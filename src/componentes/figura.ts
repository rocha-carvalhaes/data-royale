const ler = (texto: string | (() => string)): string => (typeof texto === "function" ? texto() : texto);

/**
 * Figura de gráfico que se redesenha quando o quadro muda de tamanho (girar o aparelho,
 * redimensionar a janela). `desenhar` recebe a largura em px e devolve o gráfico.
 * A legenda em texto fica fora do desenho: é a alternativa para quem não vê o gráfico.
 * `registrar` entrega a função que redesenha, para quem troca a forma de ver o dado.
 */
export function criarFiguraResponsiva(
  rotulo: string | (() => string),
  textoLegenda: string | (() => string),
  desenhar: (largura: number) => Promise<SVGElement | HTMLElement>,
  registrar?: (redesenhar: () => void) => void,
): HTMLElement {
  const figura = document.createElement("figure");
  figura.className = "grafico";
  const legenda = document.createElement("figcaption");
  legenda.className = "grafico__legenda";
  legenda.textContent = ler(textoLegenda);
  figura.append(legenda);

  let larguraDesenhada = 0;
  const redesenhar = async (forcar = false) => {
    const largura = Math.floor(figura.clientWidth);
    if (largura < 1 || (!forcar && largura === larguraDesenhada)) return;
    larguraDesenhada = largura;
    const grafico = await desenhar(largura);
    // Grupo, e não imagem: os itens do gráfico recebem foco e abrem a dica.
    grafico.setAttribute("role", "group");
    grafico.setAttribute("aria-label", ler(rotulo));
    legenda.textContent = ler(textoLegenda);
    figura.replaceChildren(grafico, legenda);
  };
  registrar?.(() => void redesenhar(true));
  new ResizeObserver(() => void redesenhar()).observe(figura);
  return figura;
}
