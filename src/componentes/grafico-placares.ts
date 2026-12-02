import { MAX_COROAS } from "../dados/analises.ts";
import { formatarNumero, t } from "../i18n/index.ts";
import { criarAlternador } from "./alternador.ts";
import { ligarAlvos, retangulosEm, type Alvo } from "./alvos.ts";
import type { ConteudoDica } from "./dica.ts";
import { criarFiguraResponsiva } from "./figura.ts";
import { hexParaRgb, melhorTexto, misturar, nivelDeCor } from "./contraste.ts";
import { porcento } from "./grafico-resultados.ts";
import { valorToken } from "./tokens.ts";

/** O que cada célula mostra: a parte das batalhas ou o número delas. */
type Escala = "taxa" | "batalhas";
type Desfecho = "win" | "draw" | "loss";

const VALORES = Array.from({ length: MAX_COROAS + 1 }, (_, i) => i);
const FORMA = { win: "▲", draw: "■", loss: "▼" } as const;
const NOME = { win: "resultado.vitoria", draw: "resultado.empate", loss: "resultado.derrota" } as const;
const SOBRE = { win: "--cor-sobre-vitoria", draw: "--cor-sobre-empate", loss: "--cor-sobre-derrota" } as const;
const COR = { win: "--cor-vitoria-grafico", draw: "--cor-empate", loss: "--cor-derrota-grafico" } as const;
const CELULA_MAXIMA = 84;
/** Espaço à esquerda para os números e o título do eixo das suas coroas. */
const MARGEM_ESQUERDA = 56;

type Escalas = { scale(nome: "x" | "y"): { apply(v: number): number; bandwidth: number } };

interface Celula {
  voce: number;
  adversario: number;
  n: number;
  desfecho: Desfecho;
  /** Decidida por uma coroa. */
  porUma: boolean;
}

const desfechoDe = (voce: number, adversario: number): Desfecho => (voce > adversario ? "win" : voce < adversario ? "loss" : "draw");

function conteudoDaCelula(c: Celula, total: number): ConteudoDica {
  const linhas = [
    { rotulo: t("dica.batalhas"), valor: formatarNumero(c.n) },
    { rotulo: t("dica.dototal"), valor: porcento(total ? c.n / total : null) },
  ];
  if (c.porUma) linhas.push({ rotulo: t("dica.margem"), valor: t("dica.umacoroa") });
  return { titulo: t("dica.placar", { voce: c.voce, adversario: c.adversario, resultado: `${FORMA[c.desfecho]} ${t(NOME[c.desfecho])}` }), linhas };
}

/**
 * Matriz de placares: as suas coroas nas linhas (0 no topo) e as do adversário nas colunas. A cor é o
 * desfecho (vitória abaixo da diagonal, derrota acima) e a intensidade é quantas batalhas terminaram assim.
 * O contorno forte marca as decididas por uma coroa.
 */
export function criarGraficoPlacares(matriz: number[][]): HTMLElement {
  let escala: Escala = "taxa";
  let redesenhar = () => {};
  const total = matriz.flat().reduce((a, b) => a + b, 0);
  const maximo = Math.max(1, ...matriz.flat());
  const celulas: Celula[] = VALORES.flatMap((voce) =>
    VALORES.map((adversario) => ({
      voce,
      adversario,
      n: matriz[voce][adversario],
      desfecho: desfechoDe(voce, adversario),
      porUma: Math.abs(voce - adversario) === 1,
    })),
  );
  const itens = celulas
    .filter((c) => c.n > 0)
    .map((c) => t("grafico.placares.item", { voce: c.voce, adversario: c.adversario, batalhas: formatarNumero(c.n) }))
    .join("; ");

  const figura = criarFiguraResponsiva(
    t("grafico.placares.alt", { itens }),
    () => t("grafico.placares.legenda"),
    async (largura) => {
      const Plot = await import("@observablehq/plot");
      const emTaxa = escala === "taxa";
      const lado = Math.min(CELULA_MAXIMA, Math.floor((largura - MARGEM_ESQUERDA - 8) / VALORES.length));
      const miolo = lado * VALORES.length;
      const altura = 40 + miolo + 12;
      const grafico = Plot.plot({
        width: largura,
        height: altura,
        marginLeft: MARGEM_ESQUERDA,
        marginRight: Math.max(0, largura - MARGEM_ESQUERDA - miolo),
        marginTop: 40,
        marginBottom: 12,
        style: {
          background: "transparent",
          color: valorToken("--cor-texto-secundario"),
          fontFamily: valorToken("--fonte-numero"),
          fontSize: valorToken("--texto-eixo-tamanho"),
          overflow: "visible",
        },
        x: { domain: VALORES, axis: "top", label: t("grafico.placares.x"), tickSize: 0, padding: 0.04 },
        y: { domain: VALORES, label: t("grafico.placares.y"), tickSize: 0, padding: 0.04 },
        color: {
          domain: ["win", "draw", "loss"],
          range: [valorToken("--cor-vitoria-grafico"), valorToken("--cor-empate"), valorToken("--cor-derrota-grafico")],
        },
        marks: [
          // Células sem batalhas: só o contorno tracejado.
          Plot.cell(
            celulas.filter((c) => c.n === 0),
            { x: "adversario", y: "voce", fill: "none", stroke: valorToken("--cor-linha"), strokeDasharray: "3 3", rx: 4, inset: 1 },
          ),
          Plot.cell(
            celulas.filter((c) => c.n > 0),
            {
              x: "adversario",
              y: "voce",
              fill: (c: Celula) => c.desfecho,
              fillOpacity: (c: Celula) => nivelDeCor(c.n / maximo),
              stroke: (c: Celula) => (c.porUma ? valorToken("--cor-texto") : valorToken("--cor-linha")),
              strokeWidth: (c: Celula) => (c.porUma ? 2 : 1),
              rx: 4,
              inset: 1,
            },
          ),
          Plot.text(
            celulas.filter((c) => c.n > 0),
            {
              x: "adversario",
              y: "voce",
              text: (c: Celula) => (emTaxa ? porcento(c.n / total) : formatarNumero(c.n)),
              // O texto é o de maior contraste sobre a cor da célula já misturada com a superfície.
              fill: (c: Celula) =>
                melhorTexto(misturar(hexParaRgb(valorToken(COR[c.desfecho])), hexParaRgb(valorToken("--cor-superficie")), nivelDeCor(c.n / maximo)), [
                  valorToken("--cor-texto"),
                  valorToken(SOBRE[c.desfecho]),
                  valorToken("--cor-superficie"),
                ]),
              fontSize: valorToken("--texto-numero-tamanho"),
            },
          ),
        ],
      }) as SVGElement & Escalas;
      const x = grafico.scale("x");
      const y = grafico.scale("y");
      const alvos: Alvo[] = celulas.map((c) => {
        const caixa = { x: x.apply(c.adversario) - 1, y: y.apply(c.voce) - 1, largura: x.bandwidth + 2, altura: y.bandwidth + 2 };
        return {
          caixa,
          conteudo: conteudoDaCelula(c, total),
          marcas: retangulosEm(grafico, "cell", caixa),
          foco: { x: caixa.x + caixa.largura / 2, y: caixa.y + caixa.altura / 2 },
        };
      });
      return ligarAlvos(grafico, alvos, "ambos");
    },
    (f) => (redesenhar = f),
  );

  const alternador = criarAlternador<Escala>({
    dica: t("grafico.placares.escala"),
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
