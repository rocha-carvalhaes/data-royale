import { formatarData, formatarDataCurta, formatarNumero, t } from "../i18n/index.ts";
import type { PontoTrofeus } from "../dados/jogador.ts";
import { criarDica, ligarFechamento, pontoDoEvento, textoDaDica, type ConteudoDica } from "./dica.ts";
import { criarFiguraResponsiva } from "./figura.ts";
import { valorToken } from "./tokens.ts";

const RESULTADO = { win: "resultado.vitoria", draw: "resultado.empate", loss: "resultado.derrota" } as const;
const FORMA = { win: "▲", draw: "■", loss: "▼" } as const;

function conteudoDaBatalha(p: PontoTrofeus): ConteudoDica {
  const linhas = [{ rotulo: t("dica.trofeus"), valor: formatarNumero(p.trofeus) }];
  if (p.resultado) linhas.push({ rotulo: t("coluna.resultado"), valor: `${FORMA[p.resultado]} ${t(RESULTADO[p.resultado])}` });
  if (p.variacao !== null) {
    linhas.push({ rotulo: t("coluna.variacao"), valor: formatarNumero(p.variacao, { signDisplay: "exceptZero" }) });
  }
  return { titulo: formatarData(p.quando, true), linhas };
}

type Escalas = { scale(nome: "x"): { apply(v: Date): number; range: number[] }; scale(nome: "y"): { apply(v: number): number } };

/** Uma área de toque e foco sobre o gráfico: mouse e toque pegam a batalha mais próxima; as setas percorrem. */
function ligarInteracao(grafico: SVGElement, serie: PontoTrofeus[], largura: number, altura: number): HTMLElement {
  const quadro = document.createElement("div");
  quadro.className = "grafico__quadro";
  const dica = criarDica();
  const escalas = grafico as SVGElement & Escalas;
  const x = escalas.scale("x");
  const y = escalas.scale("y");
  const posicoes = serie.map((p) => x.apply(p.quando));
  const svg = "http://www.w3.org/2000/svg";

  const marca = document.createElementNS(svg, "circle");
  marca.setAttribute("class", "grafico__marca");
  marca.setAttribute("r", "5");
  const alvo = document.createElementNS(svg, "rect");
  alvo.setAttribute("class", "grafico__alvo");
  alvo.setAttribute("width", String(largura));
  alvo.setAttribute("height", String(altura));
  alvo.setAttribute("tabindex", "0");
  alvo.setAttribute("role", "button");
  alvo.setAttribute("aria-label", t("grafico.trofeus.navegar"));

  let atual = serie.length - 1;
  const abrir = (i: number, cursor?: PointerEvent | MouseEvent) => {
    atual = i;
    const conteudo = conteudoDaBatalha(serie[i]);
    marca.setAttribute("cx", String(posicoes[i]));
    marca.setAttribute("cy", String(y.apply(serie[i].trofeus)));
    quadro.classList.add("grafico__quadro--realcando");
    alvo.setAttribute("aria-label", `${textoDaDica(conteudo)}. ${t("grafico.trofeus.navegar")}`);
    if (cursor) dica.mostrar(conteudo, pontoDoEvento(cursor, quadro), "pointerType" in cursor && cursor.pointerType === "touch");
    else dica.mostrar(conteudo, { x: posicoes[i], y: y.apply(serie[i].trofeus) });
  };
  const maisProximo = (e: MouseEvent) => {
    const px = ((e.clientX - grafico.getBoundingClientRect().left) * largura) / grafico.getBoundingClientRect().width;
    abrir(posicoes.reduce((melhor, p, i) => (Math.abs(p - px) < Math.abs(posicoes[melhor] - px) ? i : melhor), 0), e);
  };
  alvo.addEventListener("pointermove", maisProximo);
  alvo.addEventListener("click", maisProximo);
  alvo.addEventListener("focus", () => {
    if (alvo.matches(":focus-visible")) abrir(atual);
  });
  alvo.addEventListener("keydown", (e) => {
    const passo = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
    if (!passo) return;
    e.preventDefault();
    abrir(Math.min(serie.length - 1, Math.max(0, atual + passo)));
  });

  grafico.append(marca, alvo);
  ligarFechamento(quadro, () => {
    quadro.classList.remove("grafico__quadro--realcando");
    dica.esconder();
  });
  quadro.append(grafico, dica.elemento);
  return quadro;
}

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
    const altura = 220;
    const grafico = Plot.plot({
      width: largura,
      height: altura,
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
    return ligarInteracao(grafico as SVGElement, serie, largura, altura);
  });
}
