"""Gera os SVGs do logotipo Data Royale (versão A, sem contorno) em design/logotipo/.

As letras saem como curvas (caminhos) tiradas da Titan One, sem depender da fonte.
Rodar: python3 tools/gerar_logotipo.py   (precisa de fonttools e brotli)
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from _glifos import avanco, caminho  # noqa: E402

SAIDA = pathlib.Path(__file__).resolve().parent.parent / "design" / "logotipo"
M={"R":71.6,"o":68.5,"y":66.1,"a":66.4,"l":34.0,"e":64.0,"D":73.1,"t":48.2}
ASC={"R":72,"o":59,"y":58,"a":59,"l":78,"e":59,"D":71,"t":78}
def letras(txt,fs,x0,yb,rots,sc,sk,dy,track):
    out=[];x=x0
    for i,ch in enumerate(txt):
        w=avanco(ch,fs);h=ASC[ch]*fs/100
        cx=x+w/2;cy=yb-h/2
        tr=f'translate({cx:.1f} {cy+dy[i]:.1f}) rotate({rots[i]}) skewX({sk[i]}) scale({sc[i][0]} {sc[i][1]}) translate({-cx:.1f} {-cy:.1f})'
        out.append((ch,x,yb,tr)); x+=w+track
    return out
def tx(ch,x,y,tr,size,fill,stroke=None,sw=0):
    s=f'<path d="{caminho(ch,x,y,size)}" transform="{tr}" fill="{fill}"'
    if stroke: s+=f' stroke="{stroke}" stroke-width="{sw}" stroke-linejoin="round"'
    return s+'/>'
def svg(k,cd,cr,bg,gap):
    fs=84;yb=176
    R=letras("Royale",fs,20,yb,[-4*k,-7*k,-3*k,-8*k,-5*k,-3*k],[(1,1),(0.9,1.04),(0.88,1.06),(0.92,1.0),(1,1.02),(1,1)],[0,0,0,0,0,0],[0,1,0,1,0,0],-9 if gap else -7)
    fd=56;ytop=yb-0.59*fs
    D=letras("Data",fd,76,ytop+2,[6*k,10*k,13*k,9*k],[(1.02,0.95),(1,1.05),(0.96,1.06),(1.05,0.95)],[2*k,-3*k,4*k,-2*k],[0,0,0,0],-3 if gap else -1)
    o=[]
    for grupo,size,cor in ((R,fs,cr),(D,fd,cd)):
        for a in grupo:
            if gap:o.append(tx(*a[:4],size,bg,bg,5))
            o.append(tx(*a[:4],size,cor))
    return f'<svg viewBox="14 74 284 126" width="270" role="img" aria-label="Data Royale">{"".join(o)}</svg>'

FUNDOS = (
    # nome, fundo, "Data", "Royale"
    ("barra-preta", "#0A0A0B", "#FFFFFF", "#4DA3FF"),
    ("fundo-azul-claro", "#1668E8", "#FFFFFF", "#08153A"),
    ("fundo-azul-escuro", "#08153A", "#FFFFFF", "#4DA3FF"),
    ("branco", "#FFFFFF", "#0E1628", "#1668E8"),
)

if __name__ == "__main__":
    SAIDA.mkdir(parents=True, exist_ok=True)
    for nome, bg, cd, cr in FUNDOS:
        conteudo = svg(1.3, cd, cr, bg, True).replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ', 1)
        (SAIDA / f"{nome}.svg").write_text(conteudo, encoding="utf-8")
        if nome == "barra-preta":
            (SAIDA.parent.parent / "public" / "logotipo.svg").write_text(conteudo.replace(' width="270"', ""), encoding="utf-8")  # usado na barra de navegação
        print(nome)
