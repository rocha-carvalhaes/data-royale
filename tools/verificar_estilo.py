"""Verificação automática de estilo (issue #16): reprova valor de estilo fora dos tokens.

Uso: python3 tools/verificar_estilo.py [--raiz DIR]   (sai com 1 se houver violação)

Lê src/**/*.css, *.ts e index.html. Não lê src/tokens.css (gerado) nem *.test.ts (não renderizam). Regras:
  cor-literal      cor escrita à mão (#hex, rgb(), hsl(), nome de cor); usar var(--cor-*)
  tipografia       font-family, font-size, font-weight ou line-height sem var(--...)
  espaco           padding, margin, gap com medida fixa; usar var(--espaco-*)
  raio             border-radius com medida fixa; usar var(--raio-*)
  proibido         box-shadow, text-shadow, text-stroke, drop-shadow (política do Supercell: sem
                   contorno, relevo ou sombra)
  var-inexistente  var(--x) que não existe em src/tokens.css
  (os blocos @font-face de src/fonts.css, e só desse arquivo, ficam fora das regras de tipografia)
  estilo-inline    atributo style, .style. e cssText no HTML/TS
  elemento-solto   <button>, <dialog>, <input>, <select>, <textarea> fora de src/componentes/
Exceções só em design/estilo-excecoes.json, com motivo, e passam por revisão no PR.
"""
import json
import pathlib
import re
import sys

NOMES_COR = (
    "white|black|red|blue|green|yellow|orange|purple|pink|gray|grey|silver|gold|navy|teal|maroon|"
    "crimson|cyan|magenta|brown|lime|olive|aqua|fuchsia|indigo|violet|coral|salmon|tomato|khaki"
)
RE_COR = re.compile(rf"#[0-9a-fA-F]{{3,8}}\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color-mix)\(|(?<![\w-])(?:{NOMES_COR})(?![\w-])", re.I)
PROPS_COR = re.compile(r"^(color|background(-color|-image)?|border(-[a-z]+)*-color|border(-[a-z]+)?|outline(-color)?|fill|stroke|accent-color|caret-color)$")
PROPS_TIPO = {"font-family", "font-size", "font-weight", "line-height"}
PROPS_ESPACO = re.compile(r"^(padding|margin)(-(top|right|bottom|left|inline|block)(-(start|end))?)?$|^(gap|row-gap|column-gap)$")
PROPS_RAIO = re.compile(r"^border(-(top|bottom|start|end)-(left|right|start|end))?-radius$")
PROIBIDAS = {"box-shadow", "text-shadow", "-webkit-text-stroke", "text-stroke", "-webkit-text-stroke-width"}
RE_MEDIDA = re.compile(r"(?<![\w.-])-?\d*\.?\d+(px|rem|em|vw|vh|pt)\b")
RE_DECL = re.compile(r"([a-zA-Z-]+)\s*:\s*([^;{}]+?)(?=;|})", re.S)
RE_VAR = re.compile(r"var\(\s*(--[a-zA-Z0-9-]+)")
RE_ELEMENTO = re.compile(r"<(button|dialog|input|select|textarea)\b", re.I)
RE_INLINE = re.compile(r"""\bstyle\s*=\s*["'`]|\.style\.|\.style\[|cssText|setAttribute\(\s*["']style["']""")
RE_STR_COR = re.compile(r"""["'`]\s*(#[0-9a-fA-F]{3,8}|rgba?\(|hsla?\()""")


def sem_comentarios_css(t: str) -> str:
    return re.sub(r"/\*.*?\*/", lambda m: re.sub(r"[^\n]", " ", m.group(0)), t, flags=re.S)


RE_FONT_FACE = re.compile(r"@font-face\s*\{[^{}]*\}")
ARQUIVO_FONTES = "src/fonts.css"


def sem_font_face(t: str) -> str:
    """Em src/fonts.css, as declarações de @font-face definem as fontes e ficam fora das regras de tipografia."""
    return RE_FONT_FACE.sub(lambda m: re.sub(r"[^\n]", " ", m.group(0)), t)


def linha_de(texto: str, pos: int) -> int:
    return texto.count("\n", 0, pos) + 1


def verificar_css(rel: str, texto: str, vars_ok: set[str]) -> list[tuple]:
    achados = []
    t = sem_comentarios_css(texto)
    if rel == ARQUIVO_FONTES:
        t = sem_font_face(t)
    for m in RE_DECL.finditer(t):
        prop, valor = m.group(1).lower(), m.group(2).strip()
        ln = linha_de(t, m.start())
        if prop.startswith("--"):
            continue
        if prop in PROIBIDAS or "drop-shadow(" in valor:
            achados.append((rel, ln, "proibido", f"{prop} não é permitido (sem sombra, contorno ou relevo)"))
        if PROPS_COR.match(prop):
            sem_var = RE_VAR.sub("", valor)
            if RE_COR.search(sem_var):
                achados.append((rel, ln, "cor-literal", f"{prop}: {valor}; use var(--cor-*)"))
        if prop in PROPS_TIPO and not valor.startswith(("var(", "inherit", "initial", "unset", "normal")):
            achados.append((rel, ln, "tipografia", f"{prop}: {valor}; use var(--texto-*) ou var(--fonte-*)"))
        if (PROPS_ESPACO.match(prop) or PROPS_RAIO.match(prop)) and RE_MEDIDA.search(re.sub(r"var\([^)]*\)", "", valor)):
            regra = "raio" if PROPS_RAIO.match(prop) else "espaco"
            ref = "var(--raio-*)" if regra == "raio" else "var(--espaco-*)"
            achados.append((rel, ln, regra, f"{prop}: {valor}; use {ref}"))
    for m in RE_VAR.finditer(t):
        if m.group(1) not in vars_ok:
            achados.append((rel, linha_de(t, m.start()), "var-inexistente", f"{m.group(1)} não existe em src/tokens.css"))
    return achados


def verificar_codigo(rel: str, texto: str, em_componentes: bool) -> list[tuple]:
    achados = []
    for m in RE_INLINE.finditer(texto):
        achados.append((rel, linha_de(texto, m.start()), "estilo-inline", "estilo inline; use um componente do catálogo ou uma classe com tokens"))
    for m in RE_STR_COR.finditer(texto):
        achados.append((rel, linha_de(texto, m.start()), "cor-literal", "cor escrita à mão no código; leia o token com var(--cor-*)"))
    if not em_componentes:
        for m in RE_ELEMENTO.finditer(texto):
            achados.append((rel, linha_de(texto, m.start()), "elemento-solto", f"<{m.group(1)}> fora de src/componentes/; use o componente do catálogo"))
    return achados


def carregar_excecoes(raiz: pathlib.Path) -> list[dict]:
    arq = raiz / "design" / "estilo-excecoes.json"
    if not arq.exists():
        return []
    itens = json.loads(arq.read_text(encoding="utf-8")).get("excecoes", [])
    for i in itens:
        if not i.get("motivo"):
            raise SystemExit(f"exceção sem motivo em design/estilo-excecoes.json: {i}")
    return itens


def verificar(raiz: pathlib.Path) -> list[tuple]:
    tokens = raiz / "src" / "tokens.css"
    vars_ok = set(re.findall(r"(--[a-zA-Z0-9-]+)\s*:", tokens.read_text(encoding="utf-8"))) if tokens.exists() else set()
    arquivos = [p for p in (raiz / "src").rglob("*") if p.suffix in {".css", ".ts"} and p != tokens and not p.name.endswith(".test.ts")]
    if (raiz / "index.html").exists():
        arquivos.append(raiz / "index.html")
    achados = []
    for p in sorted(arquivos):
        rel = p.relative_to(raiz).as_posix()
        texto = p.read_text(encoding="utf-8")
        if p.suffix == ".css":
            achados += verificar_css(rel, texto, vars_ok)
        else:
            achados += verificar_codigo(rel, texto, rel.startswith("src/componentes/"))
    excecoes = carregar_excecoes(raiz)
    return [a for a in achados if not any(e["arquivo"] == a[0] and e["regra"] == a[2] for e in excecoes)]


if __name__ == "__main__":
    raiz = pathlib.Path(sys.argv[sys.argv.index("--raiz") + 1]) if "--raiz" in sys.argv else pathlib.Path(__file__).resolve().parent.parent
    achados = verificar(raiz)
    for rel, ln, regra, msg in achados:
        print(f"{rel}:{ln}: [{regra}] {msg}")
    print(f"\n{len(achados)} violação(ões) de estilo" if achados else "estilo: nenhuma violação")
    sys.exit(1 if achados else 0)
