import { CARTAS_VISIVEIS, ordenarPorTaxa, type CartaClassificada } from "../dados/analises.ts";
import { formatarNumero, plural, t } from "../i18n/index.ts";
import { ligarAlvos, retangulosEm, type Alvo } from "./alvos.ts";
import { criarBotao } from "./botao.ts";
import type { ConteudoDica } from "./dica.ts";
import { criarFiguraResponsiva } from "./figura.ts";
import { porcento } from "./grafico-resultados.ts";
import { valorToken } from "./tokens.ts";

/** O número ao lado da barra é sempre a taxa de vitórias; por isso o símbolo é sempre o de vitória. */
const VITORIA = "▲";
const LINHA = 32;

type Escalas = {
  scale(nome: "y"): { apply(v: string): number; bandwidth: number; step: number };
};

function conteudoDaCarta(c: CartaClassificada, geral: number): ConteudoDica {
  return {
    titulo: c.nome,
    linhas: [
      { rotulo: t("dica.cartas.batalhas"), valor: formatarNumero(c.n) },
      { rotulo: `${VITORIA} ${t("kpi.vitorias")}`, valor: `${formatarNumero(c.vitorias)} (${porcento(c.taxa)})` },
      { rotulo: t("dica.cartas.geral"), valor: porcento(geral) },
    ],
  };
}

/**
 * Taxa de vitórias contra cada carta do adversário, em barras deitadas, da que mais atrapalha para a que
 * menos. Mostra só as primeiras; "Ver todas" abre o resto (a lista já vem cortada no máximo de barras; `limitado` avisa que há mais). A linha tracejada é a taxa geral do jogador.
 */
export function criarGraficoCartas(cartas: CartaClassificada[], geral: number, limitado = false): HTMLElement {
  let todas = false;
  let redesenhar = () => {};
  // `cartas` vem da que mais atrapalha para a que menos (decide quais entram); as barras vão da menor taxa para a maior.
  const mostradas = () => ordenarPorTaxa(todas ? cartas : cartas.slice(0, CARTAS_VISIVEIS));
  const itens = cartas
    .map((c) => t("grafico.cartas.item", { carta: c.nome, taxa: porcento(c.taxa), batalhas: plural("jogador.batalhas", c.n) }))
    .join("; ");

  const figura = criarFiguraResponsiva(
    t("grafico.cartas.alt", { itens }),
    t("grafico.cartas.referencia", { taxa: porcento(geral) }),
    async (largura) => {
      const Plot = await import("@observablehq/plot");
      const linhas = mostradas();
      const nomes = linhas.map((c) => c.nome);
      const margemEsquerda = Math.round(Math.min(150, largura * 0.36));
      const altura = 28 + LINHA * linhas.length + 28;
      const grafico = Plot.plot({
        width: largura,
        height: altura,
        marginLeft: margemEsquerda,
        marginRight: 64,
        marginTop: 28,
        marginBottom: 28,
        style: {
          background: "transparent",
          color: valorToken("--cor-texto-secundario"),
          fontFamily: valorToken("--fonte-numero"),
          fontSize: valorToken("--texto-eixo-tamanho"),
          overflow: "visible",
        },
        x: { domain: [0, 1], grid: true, label: null, tickFormat: (d: number) => porcento(d), ticks: [0, 0.25, 0.5, 0.75, 1] },
        y: { domain: nomes, axis: null, padding: 0.3 },
        color: {
          domain: ["abaixo", "parecida", "acima"],
          range: [valorToken("--cor-derrota-grafico"), valorToken("--cor-empate"), valorToken("--cor-vitoria-grafico")],
        },
        marks: [
          // sem empilhamento: cada barra é uma carta, de 0 até a taxa (x1 e x2 explícitos)
          Plot.rectX(linhas, { x1: 0, x2: "taxa", y: "nome", fill: "tom", rx: 2 }),
          Plot.ruleX([geral], { stroke: valorToken("--cor-superficie"), strokeWidth: 4 }),
          Plot.ruleX([geral], { stroke: valorToken("--cor-texto"), strokeWidth: 2, strokeDasharray: "4 3" }),
          // Nomes das cartas, à esquerda, na fonte de texto (os números usam a de número).
          Plot.text(linhas, {
            x: 0,
            y: "nome",
            text: "nome",
            textAnchor: "end",
            dx: -8,
            fill: valorToken("--cor-texto"),
            fontFamily: valorToken("--fonte-texto"),
            fontSize: valorToken("--texto-corpo-tamanho"),
          }),
          Plot.text(linhas, {
            x: "taxa",
            y: "nome",
            text: (c: CartaClassificada) => `${VITORIA} ${porcento(c.taxa)}`,
            textAnchor: "start",
            dx: 6,
            fill: valorToken("--cor-texto"),
            stroke: valorToken("--cor-superficie"),
            strokeWidth: 3,
            paintOrder: "stroke",
            fontSize: valorToken("--texto-numero-tamanho"),
          }),
          // Coluna com o número de batalhas contra cada carta.
          Plot.text(linhas, { x: 1, y: "nome", text: (c: CartaClassificada) => formatarNumero(c.n), textAnchor: "end", dx: 64 }),
          Plot.text([t("dica.batalhas")], { frameAnchor: "top-right", dx: 64, dy: -14, textAnchor: "end" }),
        ],
      }) as SVGElement & Escalas;
      const y = grafico.scale("y");
      const alvos: Alvo[] = linhas.map((c) => {
        const topo = y.apply(c.nome) - (y.step - y.bandwidth) / 2;
        const caixa = { x: 0, y: topo, largura: largura, altura: y.step };
        return {
          caixa,
          conteudo: conteudoDaCarta(c, geral),
          marcas: retangulosEm(grafico, "rect", caixa),
          foco: { x: margemEsquerda + 40, y: topo + y.step / 2 },
        };
      });
      return ligarAlvos(grafico, alvos, "altura");
    },
    (f) => (redesenhar = f),
  );

  const bloco = document.createElement("div");
  bloco.className = "grafico__bloco";
  bloco.append(figura);
  if (cartas.length > CARTAS_VISIVEIS) {
    const abrir = () => t(limitado ? "cartas.ate" : "cartas.todas", { n: formatarNumero(cartas.length) });
    const botao = criarBotao({
      rotulo: abrir(),
      variante: "secundario",
      aoClicar: () => {
        todas = !todas;
        botao.textContent = todas ? t("cartas.poucas", { n: formatarNumero(CARTAS_VISIVEIS) }) : abrir();
        botao.setAttribute("aria-expanded", String(todas));
        redesenhar();
      },
    });
    botao.setAttribute("aria-expanded", "false");
    bloco.append(botao);
  }
  return bloco;
}
