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
    const rodinha = document.createElement("span");
    rodinha.className = "botao__rodinha";
    rodinha.setAttribute("aria-hidden", "true");
    botao.prepend(rodinha);
  }
}
