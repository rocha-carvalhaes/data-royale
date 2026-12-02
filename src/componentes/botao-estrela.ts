/**
 * Botão de estrela para fixar (favoritar). É um botão de alternar com `aria-pressed`, mas **não** é a pílula
 * `%`/`123`: ela é a única forma de alternar entre duas maneiras de ver um dado (docs/componentes.md); a estrela
 * é uma ação sobre um item (fixar ou desafixar). O nome é fixo (por exemplo, "Fixar #2Q0YUJ09R") e o estado
 * vai em `aria-pressed`.
 */
export function criarBotaoEstrela(opcoes: { marcada: boolean; rotulo: string; aoAlternar: (marcada: boolean) => void }): HTMLButtonElement {
  const botao = document.createElement("button");
  botao.type = "button";
  botao.className = "botao-estrela";
  botao.setAttribute("aria-label", opcoes.rotulo);
  botao.setAttribute("aria-pressed", String(opcoes.marcada));
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  const caminho = document.createElementNS("http://www.w3.org/2000/svg", "path");
  caminho.setAttribute("d", "m12 3.5 2.6 5.5 6 .8-4.4 4.1 1.1 5.9L12 16.9 6.7 19.8l1.1-5.9L3.4 9.8l6-.8Z");
  svg.append(caminho);
  botao.append(svg);
  botao.addEventListener("click", () => {
    const marcada = botao.getAttribute("aria-pressed") !== "true";
    botao.setAttribute("aria-pressed", String(marcada));
    opcoes.aoAlternar(marcada);
  });
  return botao;
}

/** Põe a estrela no estado dado, sem disparar `aoAlternar` (por exemplo, quando outra tela mudou a lista). */
export const definirEstrela = (botao: HTMLButtonElement, marcada: boolean): void => botao.setAttribute("aria-pressed", String(marcada));
