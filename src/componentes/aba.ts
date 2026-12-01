export interface ItemAba {
  id: string;
  rotulo: string;
  painel: HTMLElement;
}

/** Abas (tablist) com teclado: setas, Home e End. A primeira vem ativa. */
export function criarAbas(itens: ItemAba[], rotuloLista: string, opcoes: { ativa?: string; aoMudar?: (id: string) => void } = {}): HTMLElement {
  const raiz = document.createElement("div");
  raiz.className = "abas";
  const lista = document.createElement("div");
  lista.className = "abas__lista";
  lista.setAttribute("role", "tablist");
  lista.setAttribute("aria-label", rotuloLista);
  const botoes: HTMLButtonElement[] = [];

  const ativar = (indice: number, foco = false, avisar = false) => {
    itens.forEach((item, i) => {
      const ativa = i === indice;
      botoes[i].setAttribute("aria-selected", String(ativa));
      botoes[i].tabIndex = ativa ? 0 : -1;
      item.painel.hidden = !ativa;
    });
    if (foco) botoes[indice].focus();
    if (avisar) opcoes.aoMudar?.(itens[indice].id);
  };

  itens.forEach((item, i) => {
    const botao = document.createElement("button");
    botao.type = "button";
    botao.className = "abas__aba";
    botao.id = `aba-${item.id}`;
    botao.setAttribute("role", "tab");
    botao.setAttribute("aria-controls", `painel-${item.id}`);
    botao.textContent = item.rotulo;
    botao.addEventListener("click", () => ativar(i, false, true));
    botao.addEventListener("keydown", (e) => {
      const ultimo = itens.length - 1;
      const destino =
        e.key === "ArrowRight" ? (i === ultimo ? 0 : i + 1) : e.key === "ArrowLeft" ? (i === 0 ? ultimo : i - 1) : e.key === "Home" ? 0 : e.key === "End" ? ultimo : -1;
      if (destino >= 0) {
        e.preventDefault();
        ativar(destino, true, true);
      }
    });
    botoes.push(botao);
    lista.append(botao);
    item.painel.id = `painel-${item.id}`;
    item.painel.setAttribute("role", "tabpanel");
    item.painel.setAttribute("aria-labelledby", botao.id);
    item.painel.classList.add("abas__painel");
  });

  raiz.append(lista, ...itens.map((i) => i.painel));
  ativar(Math.max(0, itens.findIndex((item) => item.id === opcoes.ativa)));
  return raiz;
}
