"""Gera src/tokens.css a partir de design/cores.json e design/tokens.json.

Uso:
  python3 tools/gerar_tokens.py           grava src/tokens.css
  python3 tools/gerar_tokens.py --check   sai com erro se o CSS gerado estiver desatualizado

O tema segue o aparelho (prefers-color-scheme); data-tema="claro" ou "escuro" no <html> força um deles.
Nomes: camelCase vira kebab-case (textoSecundario -> --cor-texto-secundario).
"""
import json
import pathlib
import re
import sys

RAIZ = pathlib.Path(__file__).resolve().parent.parent
SAIDA = RAIZ / "src" / "tokens.css"


def kebab(nome: str) -> str:
    return re.sub(r"(?<=[a-z0-9])([A-Z])", lambda m: "-" + m.group(1).lower(), nome).lower()


def cores_do_tema(tema: dict, chip: dict) -> list[str]:
    linhas = [f"  --cor-{kebab(k)}: {v};" for k, v in tema.items()]
    linhas.append(f"  --cor-chip: {chip};")
    return linhas


def chip_css(cfg: dict) -> str:
    mistura = cfg["mistura"].lstrip("#")
    r, g, b = (int(mistura[i:i + 2], 16) for i in (0, 2, 4))
    return f"rgb({r} {g} {b} / {int(round(cfg['proporcao'] * 100))}%)"


def gerar() -> str:
    cores = json.loads((RAIZ / "design" / "cores.json").read_text(encoding="utf-8"))
    tk = json.loads((RAIZ / "design" / "tokens.json").read_text(encoding="utf-8"))
    comuns = []
    comuns += [f"  --espaco-{k}: {v}px;" for k, v in tk["espacamento"].items()]
    comuns += [f"  --raio-{k}: {v}px;" for k, v in tk["raio"].items()]
    for k, v in tk["interacao"].items():
        comuns.append(f"  --{k}: {v};" if isinstance(v, float) else f"  --{k}: {v}px;")
    comuns += [f"  --fonte-{k}: {v};" for k, v in tk["fontes"].items()]
    for nome, t in tk["texto"].items():
        comuns += [
            f"  --texto-{nome}-fonte: var(--fonte-{t['fonte']});",
            f"  --texto-{nome}-tamanho: {t['tamanho']}px;",
            f"  --texto-{nome}-peso: {t['peso']};",
            f"  --texto-{nome}-altura: {t['altura']};",
        ]
    claro = cores_do_tema(cores["temas"]["claro"], chip_css(cores["chip"]["claro"]))
    escuro = cores_do_tema(cores["temas"]["escuro"], chip_css(cores["chip"]["escuro"]))
    partes = [
        "/* GERADO por tools/gerar_tokens.py a partir de design/cores.json e design/tokens.json.",
        "   Não edite: mude os JSON e gere de novo. */",
        ":root {", "  color-scheme: light dark;", *comuns, *claro, "}",
        "@media (prefers-color-scheme: dark) {", "  :root:not([data-tema=\"claro\"]) {", *["  " + x for x in escuro], "  }", "}",
        ":root[data-tema=\"claro\"] {", "  color-scheme: light;", *claro, "}",
        ":root[data-tema=\"escuro\"] {", "  color-scheme: dark;", *escuro, "}",
        "",
    ]
    return "\n".join(partes)


if __name__ == "__main__":
    css = gerar()
    if "--check" in sys.argv:
        if not SAIDA.exists() or SAIDA.read_text(encoding="utf-8") != css:
            print("src/tokens.css está desatualizado: rode python3 tools/gerar_tokens.py")
            sys.exit(1)
        print("src/tokens.css está em dia")
    else:
        SAIDA.write_text(css, encoding="utf-8")
        print(f"gravado {SAIDA.relative_to(RAIZ)}")
