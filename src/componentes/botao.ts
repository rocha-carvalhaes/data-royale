export type VarianteBotao = "primario" | "secundario" | "terciario" | "remocao" | "sobre-fundo";

export interface OpcoesBotao {
  rotulo: string;
  variante?: VarianteBotao;
  tipo?: "button" | "submit";
  aoClicar?: () => void;
}

/** Botão do catálogo. Um primário por tela; "remocao" só para pedir remoção dos dados; "sobre-fundo" é a ação discreta direto sobre o fundo azul. */
export function criarBotao(opcoes: OpcoesBotao): HTMLButtonElement {
  const botao = document.createElement("button");
  botao.type = opcoes.tipo ?? "button";
  botao.className = `botao botao--${opcoes.variante ?? "primario"}`;
  botao.textContent = opcoes.rotulo;
  if (opcoes.aoClicar) botao.addEventListener("click", opcoes.aoClicar);
  return botao;
}

/** Estado "carregando": roda a rodinha, desativa o clique e avisa o leitor de tela. */
export function definirCarregando(botao: HTMLButtonElement, carregando: boolean, rotulo: string): void {
  botao.classList.toggle("botao--carregando", carregando);
  botao.setAttribute("aria-busy", String(carregando));
  botao.setAttribute("aria-disabled", String(carregando));
  botao.dataset.carregando = String(carregando);
  botao.textContent = rotulo;
  if (carregando) {
    botao.prepend(criarRodinha());
  }
}

const SVG = "http://www.w3.org/2000/svg";

/** Ícone de carregamento: um arco de pontas redondas gira sobre um trilho suave; usa a cor do texto do botão. */
function criarRodinha(): SVGSVGElement {
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("class", "botao__rodinha");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  for (const classe of ["botao__rodinha-trilho", "botao__rodinha-arco"]) {
    const c = document.createElementNS(SVG, "circle");
    c.setAttribute("class", classe);
    c.setAttribute("cx", "12");
    c.setAttribute("cy", "12");
    c.setAttribute("r", "9");
    svg.append(c);
  }
  return svg;
}
