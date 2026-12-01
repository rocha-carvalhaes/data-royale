import { formatarData, formatarDataCurta, formatarNumero, t } from "../i18n/index.ts";
import type { PontoTrofeus } from "../dados/jogador.ts";
import { criarFiguraResponsiva } from "./figura.ts";
import { valorToken } from "./tokens.ts";

/** Linha dos troféus no começo de cada batalha. O Plot só é baixado quando a tela precisa dele. */
export function criarGraficoTrofeus(serie: PontoTrofeus[]): HTMLElement {
  const valores = serie.map((p) => p.trofeus);
  const legenda = t("grafico.trofeus.resumo", {
    inicio: formatarNumero(valores[0]),
    fim: formatarNumero(valores[valores.length - 1]),
    min: formatarNumero(Math.min(...valores)),
    max: formatarNumero(Math.max(...valores)),
  });
  const alt = t("grafico.trofeus.alt", { de: formatarData(serie[0].quando), ate: formatarData(serie[serie.length - 1].quando) });

  return criarFiguraResponsiva(alt, legenda, async (largura) => {
    const Plot = await import("@observablehq/plot");
    const cor = valorToken("--cor-voce");
    return Plot.plot({
      width: largura,
      height: 220,
      marginLeft: 48,
      style: {
        background: "transparent",
        color: valorToken("--cor-texto-secundario"),
        fontFamily: valorToken("--fonte-numero"),
        fontSize: valorToken("--texto-eixo-tamanho"),
      },
      x: { type: "time", label: null, ticks: Math.max(2, Math.min(6, Math.floor(largura / 130))), tickFormat: (d: Date) => formatarDataCurta(d) },
      y: { label: null, grid: true, nice: true, tickFormat: (d: number) => formatarNumero(d) },
      marks: [
        Plot.line(serie, { x: "quando", y: "trofeus", stroke: cor, strokeWidth: 2, curve: "monotone-x" }),
        Plot.dot(serie.slice(-1), { x: "quando", y: "trofeus", fill: cor, r: 3 }),
      ],
    });
  });
}
