"""Orçamento de desempenho da entrada da página (depois de `npm run build`).

A entrada (início) carrega só o JS e o CSS principais. O DuckDB-WASM (36 a 41 MB por motor) e o Plot
só podem ser baixados nas telas que consultam dados. Reprova se:
  - o JS de entrada passar de 20 KB comprimido (gzip) ou o CSS de 15 KB;
  - o index.html pré-carregar o motor, o banco ou o Plot.
Rodar: python3 tools/verificar_peso.py [--dist DIR]
"""
import gzip
import pathlib
import re
import sys

LIMITE_JS = 20 * 1024
LIMITE_CSS = 15 * 1024
PROIBIDOS = ("duckdb", "banco", "plot")


def gz(p: pathlib.Path) -> int:
    return len(gzip.compress(p.read_bytes()))


def main(dist: pathlib.Path) -> int:
    html = (dist / "index.html").read_text(encoding="utf-8")
    erros, ref = [], re.findall(r'(?:src|href)="([^"]+\.(?:js|css))"', html)
    js = css = 0
    for r in ref:
        arquivo = dist / "assets" / pathlib.Path(r).name
        if any(x in arquivo.name.lower() for x in PROIBIDOS):
            erros.append(f"o index.html carrega {arquivo.name} na entrada (deve ser sob demanda)")
        if arquivo.suffix == ".js":
            js += gz(arquivo)
        else:
            css += gz(arquivo)
    print(f"entrada: JS {js / 1024:.1f} KB e CSS {css / 1024:.1f} KB comprimidos (limites {LIMITE_JS // 1024} e {LIMITE_CSS // 1024} KB)")
    if js > LIMITE_JS:
        erros.append(f"JS de entrada acima do limite: {js / 1024:.1f} KB")
    if css > LIMITE_CSS:
        erros.append(f"CSS de entrada acima do limite: {css / 1024:.1f} KB")
    for e in erros:
        print("ERRO:", e)
    return 1 if erros else 0


if __name__ == "__main__":
    pasta = pathlib.Path(sys.argv[sys.argv.index("--dist") + 1]) if "--dist" in sys.argv else pathlib.Path(__file__).resolve().parent.parent / "dist"
    sys.exit(main(pasta))
