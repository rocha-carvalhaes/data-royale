import { criarDica, ligarFechamento, pontoDoEvento, textoDaDica, type ConteudoDica, type Ponto } from "./dica.ts";

/** Quanto o item apontado alarga de cada lado, em px: igual em barras largas e estreitas. */
const ALARGAMENTO = 2;

/** Eixos em que o item apontado fica maior: barras em pé alargam, barras deitadas engrossam, células crescem nos dois. */
export type Alargar = "largura" | "altura" | "ambos";

export interface Alvo {
  /** Área de toque e foco, em px do desenho. */
  caixa: { x: number; y: number; largura: number; altura: number };
  conteudo: ConteudoDica;
  /** Elementos do desenho que ficam maiores quando o alvo é apontado. */
  marcas: Element[];
  /** Onde a dica abre quando o foco vem do teclado, que não tem cursor. */
  foco: Ponto;
}

/** Retângulos de uma marca do Plot (pelo `aria-label` dela) cujo centro cai dentro da caixa. */
export function retangulosEm(grafico: SVGElement, marca: string, caixa: Alvo["caixa"]): Element[] {
  return [...grafico.querySelectorAll(`g[aria-label="${marca}"] rect`)].filter((r) => {
    const x = Number(r.getAttribute("x")) + Number(r.getAttribute("width")) / 2;
    const y = Number(r.getAttribute("y")) + Number(r.getAttribute("height")) / 2;
    return x >= caixa.x && x <= caixa.x + caixa.largura && y >= caixa.y && y <= caixa.y + caixa.altura;
  });
}

/**
 * Liga a dica a um gráfico: uma área de toque sobre cada item (mouse, toque e teclado), o realce só por
 * tamanho e o fechamento por Esc, saída do mouse, foco ou toque fora. Devolve o quadro que contém o gráfico.
 */
export function ligarAlvos(grafico: SVGElement, alvos: Alvo[], alargar: Alargar): HTMLElement {
  const quadro = document.createElement("div");
  quadro.className = "grafico__quadro";
  const dica = criarDica();

  const todas = new Set(alvos.flatMap((a) => a.marcas));
  const originais = new Map(
    [...todas].map((m) => [
      m,
      ["x", "y", "width", "height"].map((a) => Number(m.getAttribute(a))) as [number, number, number, number],
    ]),
  );
  const marcar = (ativas: Element[]) =>
    originais.forEach(([x, y, largura, altura], m) => {
      const sobra = ativas.includes(m) ? ALARGAMENTO : 0;
      const horizontal = alargar !== "altura" ? sobra : 0;
      const vertical = alargar !== "largura" ? sobra : 0;
      m.classList.toggle("grafico__item--ativo", sobra > 0);
      m.setAttribute("x", String(x - horizontal));
      m.setAttribute("width", String(largura + 2 * horizontal));
      m.setAttribute("y", String(y - vertical));
      m.setAttribute("height", String(altura + 2 * vertical));
    });
  const fechar = () => {
    marcar([]);
    dica.esconder();
  };

  for (const alvo of alvos) {
    const area = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    area.setAttribute("class", "grafico__alvo");
    area.setAttribute("x", String(alvo.caixa.x));
    area.setAttribute("y", String(alvo.caixa.y));
    area.setAttribute("width", String(alvo.caixa.largura));
    area.setAttribute("height", String(alvo.caixa.altura));
    area.setAttribute("tabindex", "0");
    area.setAttribute("role", "button");
    area.setAttribute("aria-label", textoDaDica(alvo.conteudo));
    const seguir = (e: PointerEvent | MouseEvent) => {
      marcar(alvo.marcas);
      dica.mostrar(alvo.conteudo, pontoDoEvento(e, quadro), "pointerType" in e && e.pointerType === "touch");
    };
    area.addEventListener("pointermove", seguir);
    area.addEventListener("click", seguir);
    area.addEventListener("focus", () => {
      if (!area.matches(":focus-visible")) return;
      marcar(alvo.marcas);
      dica.mostrar(alvo.conteudo, alvo.foco);
    });
    grafico.append(area);
  }

  ligarFechamento(quadro, fechar);
  quadro.append(grafico, dica.elemento);
  return quadro;
}
