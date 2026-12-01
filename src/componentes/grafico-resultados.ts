import { taxaVitorias, type Contagem } from "../dados/elixir.ts";
import { formatarNumero, plural, t } from "../i18n/index.ts";
import { criarAlternador } from "./alternador.ts";
import { ligarAlvos, retangulosEm, type Alvo } from "./alvos.ts";
import type { ConteudoDica } from "./dica.ts";
import { ORDEM_RESULTADOS } from "./empilhamento.ts";
import { criarFiguraResponsiva } from "./figura.ts";
import { valorToken } from "./tokens.ts";

/** Eixo vertical: parte das batalhas do grupo ou número de batalhas. */
type Escala = "taxa" | "batalhas";

const FORMA = { win: "▲", draw: "■", loss: "▼" } as const;
const NOME = { win: "kpi.vitorias", draw: "kpi.empates", loss: "kpi.derrotas" } as const;

export const porcento = (taxa: number | null): string =>
  taxa === null ? "—" : formatarNumero(taxa, { style: "percent", maximumFractionDigits: 0 });

/** Um grupo de batalhas (uma faixa de elixir, um período do dia) e como ele aparece no gráfico. */
export interface GrupoResultado extends Contagem {
  /** Rótulo curto no eixo horizontal. */
  marca: string;
  /** Título da dica. */
  titulo: string;
  /** Nome por extenso, para o texto alternativo e a legenda. */
  nome: string;
}

export interface OpcoesResultados {
  grupos: GrupoResultado[];
  /** Título do eixo horizontal. */
  rotuloX: string;
  /** Texto alternativo do gráfico; recebe a lista de grupos com a taxa de cada um. */
  descricao: (itens: string) => string;
  /** Espaço entre as barras, de 0 a 1 da largura de cada uma; mais barras largas com poucos grupos. */
  espaco?: number;
}

/** Largura mínima de cada grupo para o rótulo no topo caber; em telas estreitas ele fica só na dica. */
const LARGURA_DO_ROTULO: Record<Escala, number> = { taxa: 60, batalhas: 30 };

function conteudoDoGrupo(g: GrupoResultado): ConteudoDica {
  const resultados = ORDEM_RESULTADOS.filter((r) => r !== "draw" || g.draw > 0);
  return {
    titulo: g.titulo,
    linhas: [
      { rotulo: t("dica.batalhas"), valor: formatarNumero(g.n) },
      ...resultados.map((r) => ({
        rotulo: `${FORMA[r]} ${t(NOME[r])}`,
        valor: g.n ? `${formatarNumero(g[r])} (${porcento(g[r] / g.n)})` : formatarNumero(0),
      })),
    ],
  };
}

type Escalas = {
  scale(nome: "x"): { apply(v: string): number; bandwidth: number };
  scale(nome: "y"): { apply(v: number): number };
};

/**
 * Resultado das batalhas em cada grupo, vitória na base. Em porcentagem, as barras vão a 100 % e a
 * linha tracejada mostra a taxa de todas as batalhas; em batalhas, a altura é a quantidade.
 */
export function criarGraficoResultados(opcoes: OpcoesResultados): HTMLElement {
  const { grupos } = opcoes;
  let escala: Escala = "taxa";
  let redesenhar = () => {};
  const total = grupos.reduce((s, g) => ({ n: s.n + g.n, win: s.win + g.win, draw: s.draw + g.draw, loss: s.loss + g.loss }), {
    n: 0,
    win: 0,
    draw: 0,
    loss: 0,
  });
  const geral = taxaVitorias(total) ?? 0;
  const itens = grupos
    .filter((g) => g.n > 0)
    .map((g) => t("grafico.resultados.item", { grupo: g.nome, taxa: porcento(taxaVitorias(g)), batalhas: plural("jogador.batalhas", g.n) }))
    .join("; ");

  const figura = criarFiguraResponsiva(
    opcoes.descricao(itens),
    () => (escala === "taxa" ? t("grafico.resultados.referencia", { taxa: porcento(geral) }) : t("grafico.resultados.contagem")),
    async (largura) => {
      const Plot = await import("@observablehq/plot");
      const emTaxa = escala === "taxa";
      const altura = 280;
      const marcas = grupos.map((g) => g.marca);
      const comRotulo = (largura - 48) / grupos.length >= LARGURA_DO_ROTULO[escala];
      const valor = (g: GrupoResultado, quantidade: number) => (emTaxa ? (g.n ? quantidade / g.n : 0) : quantidade);
      const topos = grupos.map((g, i) => ({
        grupo: marcas[i],
        topo: valor(g, g.n),
        texto: g.n ? `▲ ${emTaxa ? porcento(taxaVitorias(g)) : formatarNumero(g.win)}` : "",
      }));
      const grafico = Plot.plot({
        width: largura,
        height: altura,
        marginLeft: 40,
        marginTop: 24,
        marginBottom: 44,
        style: {
          background: "transparent",
          color: valorToken("--cor-texto-secundario"),
          fontFamily: valorToken("--fonte-numero"),
          fontSize: valorToken("--texto-eixo-tamanho"),
          overflow: "visible",
        },
        x: { label: opcoes.rotuloX, domain: marcas, padding: opcoes.espaco ?? 0.15 },
        y: emTaxa
          ? { label: null, domain: [0, 1], grid: true, tickFormat: (d: number) => porcento(d) }
          : {
              label: null,
              domain: [0, Math.max(1, ...grupos.map((g) => g.n))],
              grid: true,
              tickFormat: (d: number) => (Number.isInteger(d) ? formatarNumero(d) : ""),
            },
        color: {
          domain: ORDEM_RESULTADOS,
          range: [valorToken("--cor-vitoria-grafico"), valorToken("--cor-empate"), valorToken("--cor-derrota-grafico")],
        },
        marks: [
          Plot.barY(
            grupos.flatMap((g, i) => ORDEM_RESULTADOS.map((resultado) => ({ grupo: marcas[i], resultado, altura: valor(g, g[resultado]) }))),
            {
              x: "grupo",
              y: "altura",
              fill: "resultado",
              order: ORDEM_RESULTADOS,
              // Recuo de 1 px: 2 px transparentes separam os segmentos que se tocam (regra do gráfico limpo).
              // A folga é transparente: um traço colorido deixaria uma linha escura na junção.
              inset: 1,
              rx: 2,
            },
          ),
          // Linha da taxa geral, com uma faixa da cor da superfície por baixo para aparecer sobre as barras.
          ...(emTaxa
            ? [
                Plot.ruleY([geral], { stroke: valorToken("--cor-superficie"), strokeWidth: 4 }),
                Plot.ruleY([geral], { stroke: valorToken("--cor-texto"), strokeWidth: 2, strokeDasharray: "4 3" }),
              ]
            : []),
          ...(comRotulo
            ? [
                Plot.text(topos, {
                  x: "grupo",
                  y: "topo",
                  dy: -10,
                  text: "texto",
                  fill: valorToken("--cor-texto"),
                  fontSize: valorToken("--texto-numero-tamanho"),
                }),
              ]
            : []),
        ],
      }) as SVGElement & Escalas;
      const x = grafico.scale("x");
      const y = grafico.scale("y");
      const alvos: Alvo[] = grupos.map((g, i) => {
        const caixa = { x: x.apply(marcas[i]), y: 0, largura: x.bandwidth, altura };
        return {
          caixa,
          conteudo: conteudoDoGrupo(g),
          marcas: retangulosEm(grafico, "bar", caixa),
          foco: { x: caixa.x + caixa.largura / 2, y: (y.apply(topos[i].topo) + y.apply(0)) / 2 },
        };
      });
      return ligarAlvos(grafico, alvos, "largura");
    },
    (f) => (redesenhar = f),
  );

  const alternador = criarAlternador<Escala>({
    dica: t("grafico.resultados.escala"),
    opcoes: [
      { id: "taxa", rotulo: "%", descricao: t("grafico.resultados.escala.taxa") },
      { id: "batalhas", rotulo: t("grafico.resultados.escala.numero"), descricao: t("dica.batalhas") },
    ],
    ativa: escala,
    aoMudar: (nova) => {
      escala = nova;
      redesenhar();
    },
  });
  const bloco = document.createElement("div");
  bloco.className = "grafico__bloco";
  bloco.append(alternador, figura);
  return bloco;
}
