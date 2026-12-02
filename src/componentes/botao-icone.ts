export type Icone = "busca" | "fechar";

const CAMINHOS: Record<Icone, string[]> = {
  busca: ["M16.5 11a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0Z", "m15.5 15.5 4 4"],
  fechar: ["m6 6 12 12", "M18 6 6 18"],
};

/** Botão só com ícone (a lupa e o "fechar" da barra). O nome por extenso é obrigatório: vira o `aria-label`. */
export function criarBotaoIcone(opcoes: { icone: Icone; rotulo: string; aoClicar?: () => void }): HTMLButtonElement {
  const botao = document.createElement("button");
  botao.type = "button";
  botao.className = "botao-icone";
  botao.setAttribute("aria-label", opcoes.rotulo);
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  for (const d of CAMINHOS[opcoes.icone]) {
    const caminho = document.createElementNS("http://www.w3.org/2000/svg", "path");
    caminho.setAttribute("d", d);
    svg.append(caminho);
  }
  botao.append(svg);
  if (opcoes.aoClicar) botao.addEventListener("click", opcoes.aoClicar);
  return botao;
}
