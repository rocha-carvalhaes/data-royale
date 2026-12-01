import type { DadosElixir } from "../dados/jogador.ts";
import { formatarNumero, t } from "../i18n/index.ts";
import { criarFiguraResponsiva } from "./figura.ts";
import { valorToken } from "./tokens.ts";

const NOME = { win: "resultado.vitoria", loss: "resultado.derrota", draw: "resultado.empate" } as const;
/** A última faixa reúne todo o vazamento de 10 elixires ou mais. */
const FAIXA_FINAL = 10;
/** Rótulo da borda esquerda de cada faixa; a borda direita da última não ganha rótulo. */
const rotuloFaixa = (d: number): string => (d > FAIXA_FINAL ? "" : d === FAIXA_FINAL ? `${formatarNumero(d)}+` : formatarNumero(d));
const um = (n: number) => formatarNumero(n, { maximumFractionDigits: 1 });

/** Barras empilhadas: quantas batalhas há em cada faixa de elixir vazado, divididas por resultado. */
export function criarGraficoElixir(elixir: DadosElixir): HTMLElement {
  const itens = elixir.porResultado
    .map((r) => t("grafico.elixir.item", { resultado: t(NOME[r.resultado as keyof typeof NOME]), media: um(r.media), n: formatarNumero(r.n) }))
    .join("; ");
  const legenda = t("grafico.elixir.resumo", { media: um(elixir.geral.media), n: formatarNumero(elixir.geral.n), itens });

  return criarFiguraResponsiva(t("grafico.elixir.alt"), legenda, async (largura) => {
    const Plot = await import("@observablehq/plot");
    const dados = elixir.faixas.map((f) => ({ ...f, fim: f.inicio + 1 }));
    return Plot.plot({
      width: largura,
      height: 240,
      marginLeft: 40,
      marginBottom: 44,
      style: {
        background: "transparent",
        color: valorToken("--cor-texto-secundario"),
        fontFamily: valorToken("--fonte-numero"),
        fontSize: valorToken("--texto-eixo-tamanho"),
      },
      x: { label: t("grafico.elixir.x"), tickFormat: rotuloFaixa, interval: 1 },
      y: { label: t("grafico.elixir.y"), grid: true, nice: true, tickFormat: (d: number) => formatarNumero(d) },
      color: {
        domain: ["win", "loss", "draw"],
        range: [valorToken("--cor-vitoria-grafico"), valorToken("--cor-derrota-grafico"), valorToken("--cor-empate")],
      },
      marks: [
        Plot.rectY(dados, {
          x1: "inicio",
          x2: "fim",
          y: "n",
          fill: "resultado",
          // 2 px da cor da superfície separam os segmentos que se tocam (regra do gráfico limpo).
          stroke: valorToken("--cor-superficie"),
          strokeWidth: 2,
          rx: 2,
        }),
      ],
    });
  });
}
