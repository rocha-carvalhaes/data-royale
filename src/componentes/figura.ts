/**
 * Figura de gráfico que se redesenha quando o quadro muda de tamanho (girar o aparelho,
 * redimensionar a janela). `desenhar` recebe a largura em px e devolve o SVG.
 * A legenda em texto fica fora do SVG: é a alternativa para quem não vê o gráfico.
 */
export function criarFiguraResponsiva(
  rotuloSvg: string,
  textoLegenda: string,
  desenhar: (largura: number) => Promise<SVGElement | HTMLElement>,
): HTMLElement {
  const figura = document.createElement("figure");
  figura.className = "grafico";
  const legenda = document.createElement("figcaption");
  legenda.className = "grafico__legenda";
  legenda.textContent = textoLegenda;
  figura.append(legenda);

  let larguraDesenhada = 0;
  const redesenhar = async () => {
    const largura = Math.floor(figura.clientWidth);
    if (largura < 1 || largura === larguraDesenhada) return;
    larguraDesenhada = largura;
    const svg = await desenhar(largura);
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", rotuloSvg);
    figura.replaceChildren(svg, legenda);
  };
  new ResizeObserver(() => void redesenhar()).observe(figura);
  return figura;
}
