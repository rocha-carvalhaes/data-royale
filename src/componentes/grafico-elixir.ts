import { taxaVitorias, type GrupoElixir, type ResumoVitorias } from "../dados/elixir.ts";
import { formatarNumero, plural, t } from "../i18n/index.ts";
import { criarAlternador } from "./alternador.ts";
import { criarDica, ligarFechamento, pontoDoEvento, textoDaDica, type ConteudoDica } from "./dica.ts";
import { ORDEM_RESULTADOS } from "./empilhamento.ts";
import { criarFiguraResponsiva } from "./figura.ts";
import { valorToken } from "./tokens.ts";

/** Eixo vertical: parte das batalhas da faixa ou número de batalhas. */
type Escala = "taxa" | "batalhas";

const FORMA = { win: "▲", draw: "■", loss: "▼" } as const;
const NOME = { win: "kpi.vitorias", draw: "kpi.empates", loss: "kpi.derrotas" } as const;

export const porcento = (taxa: number | null): string =>
  taxa === null ? "—" : formatarNumero(taxa, { style: "percent", maximumFractionDigits: 0 });

const nomeFaixa = (f: GrupoElixir): string =>
  f.ate === null
    ? t("faixa.mais", { de: formatarNumero(f.de) })
    : t("faixa.entre", { de: formatarNumero(f.de), ate: formatarNumero(f.ate) });

function conteudoDaFaixa(f: GrupoElixir): ConteudoDica {
  const resultados = ORDEM_RESULTADOS.filter((r) => r !== "draw" || f.draw > 0);
  return {
    titulo: t("dica.elixir.titulo", { faixa: nomeFaixa(f) }),
    linhas: [
      { rotulo: t("dica.batalhas"), valor: formatarNumero(f.n) },
      ...resultados.map((r) => ({
        rotulo: `${FORMA[r]} ${t(NOME[r])}`,
        valor: f.n ? `${formatarNumero(f[r])} (${porcento(f[r] / f.n)})` : formatarNumero(0),
      })),
    ],
  };
}

type Escalas = {
  scale(nome: "x"): { apply(v: string): number; bandwidth: number };
  scale(nome: "y"): { apply(v: number): number };
};

/** Quanto a barra apontada alarga de cada lado, em px: igual em barras largas e estreitas. */
const ALARGAMENTO = 2;
/** Largura mínima de cada faixa para o rótulo no topo caber; em telas estreitas ele fica só na dica. */
const LARGURA_DO_ROTULO: Record<Escala, number> = { taxa: 52, batalhas: 30 };

/** Área de toque e foco sobre cada barra: alarga a barra e abre a dica junto do cursor. */
function ligarInteracao(grafico: SVGElement, resumo: ResumoVitorias, marcas: string[], topos: number[], altura: number): HTMLElement {
  const quadro = document.createElement("div");
  quadro.className = "grafico__quadro";
  const dica = criarDica();
  const escalas = grafico as SVGElement & Escalas;
  const x = escalas.scale("x");
  const y = escalas.scale("y");

  const segmentos = [...grafico.querySelectorAll('g[aria-label="bar"] rect')];
  const originais = new Map(segmentos.map((s) => [s, { x: Number(s.getAttribute("x")), largura: Number(s.getAttribute("width")) }]));
  const marcar = (ativos: Element[]) =>
    originais.forEach(({ x: inicio, largura }, s) => {
      const sobra = ativos.includes(s) ? ALARGAMENTO : 0;
      s.classList.toggle("grafico__item--ativo", sobra > 0);
      s.setAttribute("x", String(inicio - sobra));
      s.setAttribute("width", String(largura + 2 * sobra));
    });
  const fechar = () => {
    marcar([]);
    dica.esconder();
  };

  resumo.faixas.forEach((faixa, i) => {
    const conteudo = conteudoDaFaixa(faixa);
    const esquerda = x.apply(marcas[i]);
    const topo = y.apply(topos[i]);
    // Os segmentos desta barra são os que começam dentro da faixa dela.
    const daBarra = segmentos.filter((s) => {
      const inicio = originais.get(s)!.x;
      return inicio >= esquerda - 1 && inicio < esquerda + x.bandwidth;
    });
    const alvo = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    alvo.setAttribute("class", "grafico__alvo");
    alvo.setAttribute("x", String(esquerda));
    alvo.setAttribute("y", "0");
    alvo.setAttribute("width", String(x.bandwidth));
    alvo.setAttribute("height", String(altura));
    alvo.setAttribute("tabindex", "0");
    alvo.setAttribute("role", "button");
    alvo.setAttribute("aria-label", textoDaDica(conteudo));
    const realcar = () => marcar(daBarra);
    const seguir = (e: PointerEvent | MouseEvent) => {
      realcar();
      dica.mostrar(conteudo, pontoDoEvento(e, quadro), "pointerType" in e && e.pointerType === "touch");
    };
    alvo.addEventListener("pointermove", seguir);
    alvo.addEventListener("click", seguir);
    // Pelo teclado não há cursor: a dica fica no meio da barra.
    alvo.addEventListener("focus", () => {
      if (!alvo.matches(":focus-visible")) return;
      realcar();
      dica.mostrar(conteudo, { x: esquerda + x.bandwidth / 2, y: (topo + y.apply(0)) / 2 });
    });
    grafico.append(alvo);
  });

  ligarFechamento(quadro, fechar);
  quadro.append(grafico, dica.elemento);
  return quadro;
}

/**
 * Resultado das batalhas em cada faixa de elixir vazado, vitória na base. Em porcentagem, as barras vão
 * a 100 % e a linha tracejada mostra a taxa de todas as batalhas; em batalhas, a altura é a quantidade.
 */
export function criarGraficoElixir(resumo: ResumoVitorias): HTMLElement {
  let escala: Escala = "taxa";
  let redesenhar = () => {};
  const geral = taxaVitorias(resumo.total) ?? 0;
  const itens = resumo.faixas
    .filter((f) => f.n > 0)
    .map((f) => t("grafico.elixir.item", { faixa: nomeFaixa(f), taxa: porcento(taxaVitorias(f)), batalhas: plural("jogador.batalhas", f.n) }))
    .join("; ");

  const figura = criarFiguraResponsiva(
    t("grafico.elixir.alt", { itens }),
    () => (escala === "taxa" ? t("grafico.elixir.referencia", { taxa: porcento(geral) }) : t("grafico.elixir.contagem")),
    async (largura) => {
      const Plot = await import("@observablehq/plot");
      const emTaxa = escala === "taxa";
      const altura = 280;
      const marcas = resumo.faixas.map((f) => (f.ate === null ? `${formatarNumero(f.de)}+` : formatarNumero(f.de)));
      const comRotulo = (largura - 48) / resumo.faixas.length >= LARGURA_DO_ROTULO[escala];
      const valor = (f: GrupoElixir, quantidade: number) => (emTaxa ? (f.n ? quantidade / f.n : 0) : quantidade);
      const topos = resumo.faixas.map((f, i) => ({
        faixa: marcas[i],
        topo: valor(f, f.n),
        texto: f.n ? `▲ ${emTaxa ? porcento(taxaVitorias(f)) : formatarNumero(f.win)}` : "",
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
        x: { label: t("grafico.elixir.x"), domain: marcas, padding: 0.15 },
        y: emTaxa
          ? { label: null, domain: [0, 1], grid: true, tickFormat: (d: number) => porcento(d) }
          : {
              label: null,
              domain: [0, Math.max(1, ...resumo.faixas.map((f) => f.n))],
              grid: true,
              tickFormat: (d: number) => (Number.isInteger(d) ? formatarNumero(d) : ""),
            },
        color: {
          domain: ORDEM_RESULTADOS,
          range: [valorToken("--cor-vitoria-grafico"), valorToken("--cor-empate"), valorToken("--cor-derrota-grafico")],
        },
        marks: [
          Plot.barY(
            resumo.faixas.flatMap((f, i) =>
              ORDEM_RESULTADOS.map((resultado) => ({ faixa: marcas[i], resultado, altura: valor(f, f[resultado]) })),
            ),
            {
              x: "faixa",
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
                  x: "faixa",
                  y: "topo",
                  dy: -10,
                  text: "texto",
                  fill: valorToken("--cor-texto"),
                  fontSize: valorToken("--texto-numero-tamanho"),
                }),
              ]
            : []),
        ],
      });
      return ligarInteracao(grafico as SVGElement, resumo, marcas, topos.map((p) => p.topo), altura);
    },
    (f) => (redesenhar = f),
  );

  const alternador = criarAlternador<Escala>({
    dica: t("grafico.elixir.escala"),
    opcoes: [
      { id: "taxa", rotulo: "%", descricao: t("grafico.elixir.escala.taxa") },
      { id: "batalhas", rotulo: t("grafico.elixir.escala.numero"), descricao: t("dica.batalhas") },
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
