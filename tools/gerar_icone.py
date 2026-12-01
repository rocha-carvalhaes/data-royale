"""Gera o ícone (D e R lado a lado, fundo preto): design/icone/icone.svg, o favicon e os PNG de public/.

As letras saem como curvas da Titan One, sem depender da fonte. Os PNG usam o Chromium do Playwright
(precisa estar instalado e resolvível pelo Node). Rodar: python3 tools/gerar_icone.py
(precisa de fonttools e brotli)
"""
import pathlib
import subprocess
import sys
import tempfile

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from _glifos import avanco, caminho  # noqa: E402

RAIZ = pathlib.Path(__file__).resolve().parent.parent
SAIDA = RAIZ / "design" / "icone"
PUBLICO = RAIZ / "public"
ASC={"D":71,"R":72}
def icone(bg,cd,cr,forma,size,k=1.3):
    fs=62;w1=avanco("D",fs);w2=avanco("R",fs);h=72*fs/100
    track=-3;tot=w1+w2+track;x0=(100-tot)/2;yb=50+h/2
    letras=[("D",x0,cd,6*k,2*k,(1.02,0.95)),("R",x0+w1+track,cr,-4*k,0,(1,1))]
    fundo={"quadrado":f'<rect width="100" height="100" rx="18" fill="{bg}"/>',"pleno":f'<rect width="100" height="100" fill="{bg}"/>',"circulo":f'<circle cx="50" cy="50" r="50" fill="{bg}"/>'}[forma]
    o=[fundo]
    for ch,x,cor,rot,sk,sc in letras:
        w=avanco(ch,fs);cx=x+w/2;cy=yb-ASC[ch]*fs/100/2
        tr=f'translate({cx:.1f} {cy:.1f}) rotate({rot}) skewX({sk}) scale({sc[0]} {sc[1]}) translate({-cx:.1f} {-cy:.1f})'
        d=caminho(ch,x,yb,fs)
        o.append(f'<path d="{d}" transform="{tr}" fill="{bg}" stroke="{bg}" stroke-width="4" stroke-linejoin="round"/>')
        o.append(f'<path d="{d}" transform="{tr}" fill="{cor}"/>')
    return f'<svg viewBox="0 0 100 100" width="{size}" height="{size}" role="img" aria-label="Data Royale">{"".join(o)}</svg>'


def _png(svg: str, destino: pathlib.Path, tamanho: int, transparente: bool) -> None:
    """Renderiza o SVG no Chromium (Playwright) e grava o PNG."""
    with tempfile.TemporaryDirectory() as d:
        entrada = pathlib.Path(d) / "i.svg"
        entrada.write_text(svg.replace('width="512" height="512"', f'width="{tamanho}" height="{tamanho}"'), encoding="utf-8")
        js = (
            "const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();"
            f"const p=await b.newPage({{viewport:{{width:{tamanho},height:{tamanho}}}}});"
            f"await p.goto('file://{entrada}');"
            f"await p.screenshot({{path:'{destino}',omitBackground:{str(transparente).lower()}}});await b.close()}})()"
        )
        subprocess.run(["node", "-e", js], check=True)


if __name__ == "__main__":
    SAIDA.mkdir(parents=True, exist_ok=True)
    def gerar(forma):
        return icone("#0A0A0B", "#FFFFFF", "#4DA3FF", forma, 512).replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ', 1)
    arredondado, pleno = gerar("quadrado"), gerar("pleno")
    (SAIDA / "icone.svg").write_text(arredondado, encoding="utf-8")
    (PUBLICO / "favicon.svg").write_text(arredondado, encoding="utf-8")
    _png(arredondado, PUBLICO / "favicon-32.png", 32, True)
    _png(pleno, PUBLICO / "apple-touch-icon.png", 180, False)
    _png(arredondado, SAIDA / "icone-512.png", 512, True)
    print("design/icone/icone.svg, icone-512.png; public/favicon.svg, favicon-32.png, apple-touch-icon.png")
