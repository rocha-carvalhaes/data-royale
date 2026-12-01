import { formatarData, formatarNumero, t } from "../i18n/index.ts";
import type { PontoTrofeus } from "../dados/jogador.ts";
import { valorToken } from "./tokens.ts";

/** Linha dos troféus no começo de cada batalha. O Plot só é baixado quando a tela precisa dele. */
export async function criarGraficoTrofeus(serie: PontoTrofeus[]): Promise<HTMLElement> {
  const Plot = await import("@observablehq/plot");
  // A largura acompanha a tela (página e cartão têm 32 px de margem de cada lado); não refaz ao girar o aparelho.
  const largura = Math.max(280, Math.min(880, document.documentElement.clientWidth - 64));
  const cor = valorToken("--cor-voce");
  const secundario = valorToken("--cor-texto-secundario");
  const figura = document.createElement("figure");
  figura.className = "grafico";
  figura.setAttribute("role", "img");
  figura.setAttribute(
    "aria-label",
    t("grafico.trofeus.alt", { de: formatarData(serie[0].quando), ate: formatarData(serie[serie.length - 1].quando) }),
  );
  const svg = Plot.plot({
    width: largura,
    height: 220,
    marginLeft: 48,
    style: { background: "transparent", color: secundario, fontFamily: valorToken("--fonte-numero"), fontSize: valorToken("--texto-eixo-tamanho") },
    x: { type: "utc", label: null, ticks: 5 },
    y: { label: null, grid: true, nice: true, tickFormat: (d: number) => formatarNumero(d) },
    marks: [
      Plot.line(serie, { x: "quando", y: "trofeus", stroke: cor, strokeWidth: 2, curve: "monotone-x" }),
      Plot.dot(serie.slice(-1), { x: "quando", y: "trofeus", fill: cor, r: 3 }),
    ],
  });
  figura.append(svg);
  return figura;
}
