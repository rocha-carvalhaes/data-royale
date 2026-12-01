export interface DadosSecao {
  id: string;
  titulo: string;
  /** Quanto a seção traz, por extenso (por exemplo, "3 análises"). */
  quantidade: string;
  cartoes: HTMLElement[];
}

/**
 * Seções de uma aba longa: o título de cada uma fica preso no topo da tela enquanto as análises dela
 * passam e, logo abaixo dele, o título do cartão que está na tela (docs/componentes.md).
 */
export function criarSecoes(secoes: DadosSecao[]): HTMLElement {
  const raiz = document.createElement("div");
  raiz.className = "secoes";
  for (const secao of secoes) {
    const elemento = document.createElement("section");
    elemento.className = "secao";
    elemento.id = `secao-${secao.id}`;
    const cabecalho = document.createElement("header");
    cabecalho.className = "secao__cabecalho";
    const titulo = document.createElement("h2");
    titulo.className = "secao__titulo";
    titulo.textContent = secao.titulo;
    const quantidade = document.createElement("span");
    quantidade.className = "secao__quantidade";
    quantidade.textContent = secao.quantidade;
    cabecalho.append(titulo, quantidade);
    elemento.append(cabecalho, ...secao.cartoes);
    raiz.append(elemento);
  }
  return raiz;
}
