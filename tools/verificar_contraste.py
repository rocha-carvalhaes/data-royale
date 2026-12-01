#!/usr/bin/env python3
"""Verifica o contraste das cores de design/cores.json (WCAG 2.1) e simula daltonismo.

Uso: python3 tools/verificar_contraste.py [--json design/cores.json]
Sai com código 1 se algum par obrigatório falhar. Só usa a biblioteca padrão.

Critérios: texto normal 4,5:1; texto grande, componentes de interface e elementos gráficos 3:1
(WCAG 2.1 AA, critérios 1.4.3 e 1.4.11). A simulação de daltonismo usa as matrizes de
Machado et al. (2009), severidade máxima, e mede a diferença de cor em CIE Lab (CIE76).
É uma aproximação: não substitui testar com pessoas.
"""
import argparse
import json
import sys
from pathlib import Path

LIMITE_DELTA_E = 20.0  # abaixo disso, as duas cores tendem a se confundir


def rgb(hexa):
    h = hexa.lstrip("#")
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))


def linear(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def luminancia(hexa):
    r, g, b = (linear(c) for c in rgb(hexa))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def razao(a, b):
    la, lb = luminancia(a), luminancia(b)
    claro, escuro = max(la, lb), min(la, lb)
    return (claro + 0.05) / (escuro + 0.05)


def misturar(base, outra, proporcao):
    a, b = rgb(base), rgb(outra)
    m = [(1 - proporcao) * x + proporcao * y for x, y in zip(a, b)]
    return "#" + "".join(f"{round(c * 255):02X}" for c in m)


MATRIZES = {
    "protanopia": [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
    "deuteranopia": [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.011820, 0.042940, 0.968881]],
    "tritanopia": [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.303900]],
}


def simular(hexa, tipo):
    lin = [linear(c) for c in rgb(hexa)]
    m = MATRIZES[tipo]
    return [max(0.0, min(1.0, sum(m[i][j] * lin[j] for j in range(3)))) for i in range(3)]


def lab(lin):
    r, g, b = lin
    x = (0.4124564 * r + 0.3575761 * g + 0.1804375 * b) / 0.95047
    y = 0.2126729 * r + 0.7151522 * g + 0.0721750 * b
    z = (0.0193339 * r + 0.1191920 * g + 0.9503041 * b) / 1.08883

    def f(t):
        return t ** (1 / 3) if t > 216 / 24389 else (24389 / 27 * t + 16) / 116

    fx, fy, fz = f(x), f(y), f(z)
    return 116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)


def delta_e(lin_a, lin_b):
    return sum((p - q) ** 2 for p, q in zip(lab(lin_a), lab(lin_b))) ** 0.5


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--json", default=str(Path(__file__).resolve().parent.parent / "design" / "cores.json"))
    dados = json.loads(Path(ap.parse_args().json).read_text(encoding="utf-8"))
    falhas = 0
    print("CONTRASTE (WCAG 2.1 AA)")
    for tema, cores in dados["temas"].items():
        print(f"\nTema {tema}")
        for p in dados["pares"]:
            fg, bg = cores[p["fg"]], cores[p["bg"]]
            r = razao(fg, bg)
            ok = r >= p["min"]
            falhas += 0 if ok else 1
            print(f"  {'OK   ' if ok else 'FALHA'} {r:5.2f}:1 (mínimo {p['min']}) {p['id']}  [{fg} sobre {bg}]")
        c = dados["chip"][tema]
        base = misturar(cores[c["base"]], c["mistura"], c["proporcao"])
        r = razao(cores[c["fg"]], base)
        ok = r >= c["min"]
        falhas += 0 if ok else 1
        print(f"  {'OK   ' if ok else 'FALHA'} {r:5.2f}:1 (mínimo {c['min']}) texto sobre o selo translúcido do cabeçalho  [{cores[c['fg']]} sobre {base}]")

    print("\nELEMENTOS QUE SE TOCAM NO GRÁFICO (3:1 entre si; se falhar, separar com 2 px da cor da superfície)")
    for tema, cores in dados["temas"].items():
        print(f"\nTema {tema}")
        for par in dados["separacao"]:
            r = razao(cores[par["a"]], cores[par["b"]])
            print(f"  {'podem se tocar' if r >= 3.0 else 'SEPARAR       '} {r:5.2f}:1 {par['id']}")

    print("\nDALTONISMO (diferença de cor ΔE; abaixo de %.0f tende a confundir)" % LIMITE_DELTA_E)
    avisos = 0
    for tema, cores in dados["temas"].items():
        print(f"\nTema {tema}")
        for par in dados["daltonismo"]:
            a, b = cores[par["a"]], cores[par["b"]]
            partes = []
            pior = 1e9
            for tipo in MATRIZES:
                d = delta_e(simular(a, tipo), simular(b, tipo))
                pior = min(pior, d)
                partes.append(f"{tipo[:5]} {d:4.0f}")
            marca = "OK   " if pior >= LIMITE_DELTA_E else "AVISO"
            avisos += 0 if pior >= LIMITE_DELTA_E else 1
            print(f"  {marca} {par['id']:<24} {' · '.join(partes)}  | razão de luminância {razao(a, b):.2f}:1")
    print(f"\nResumo: {falhas} falha(s) de contraste, {avisos} aviso(s) de daltonismo.")
    sys.exit(1 if falhas else 0)


if __name__ == "__main__":
    main()
