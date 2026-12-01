"""Gera o ícone (D e R lado a lado, fundo preto) em design/icone/icone.svg.

O SVG usa a Titan One como texto: converter o texto em curvas antes de gerar o favicon
(pendência da #6). Rodar: python3 tools/gerar_icone.py
"""
import pathlib

SAIDA = pathlib.Path(__file__).resolve().parent.parent / "design" / "icone"
M={"D":73.1,"R":71.6};ASC={"D":71,"R":72}
def icone(bg,cd,cr,forma,size,k=1.3):
    fs=62;w1=M["D"]*fs/100;w2=M["R"]*fs/100;h=72*fs/100
    track=-3;tot=w1+w2+track;x0=(100-tot)/2;yb=50+h/2
    letras=[("D",x0,cd,6*k,2*k,(1.02,0.95)),("R",x0+w1+track,cr,-4*k,0,(1,1))]
    fundo={"quadrado":f'<rect width="100" height="100" rx="18" fill="{bg}"/>',"circulo":f'<circle cx="50" cy="50" r="50" fill="{bg}"/>'}[forma]
    o=[fundo]
    for ch,x,cor,rot,sk,sc in letras:
        w=M[ch]*fs/100;cx=x+w/2;cy=yb-ASC[ch]*fs/100/2
        tr=f'translate({cx:.1f} {cy:.1f}) rotate({rot}) skewX({sk}) scale({sc[0]} {sc[1]}) translate({-cx:.1f} {-cy:.1f})'
        base=f'<text x="{x:.1f}" y="{yb:.1f}" transform="{tr}" font-size="{fs}" style="font-family:\'Titan One\',sans-serif"'
        o.append(base+f' fill="{bg}" stroke="{bg}" stroke-width="4" stroke-linejoin="round">{ch}</text>')
        o.append(base+f' fill="{cor}">{ch}</text>')
    return f'<svg viewBox="0 0 100 100" width="{size}" height="{size}" role="img" aria-label="Data Royale">{"".join(o)}</svg>'

if __name__ == "__main__":
    SAIDA.mkdir(parents=True, exist_ok=True)
    conteudo = icone("#0A0A0B", "#FFFFFF", "#4DA3FF", "quadrado", 512).replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ', 1)
    (SAIDA / "icone.svg").write_text(conteudo, encoding="utf-8")
    print("design/icone/icone.svg")
