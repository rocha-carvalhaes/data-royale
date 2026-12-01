import { criarDica, ligarFechamento, pontoDoEvento } from "./dica.ts";

export interface OpcaoAlternador<T extends string> {
  id: T;
  /** Rótulo curto dentro da pílula, como "%" ou "123". */
  rotulo: string;
  /** Nome por extenso, para o leitor de tela. */
  descricao: string;
}

/**
 * Alternador em pílula: **a única forma** de alternar entre duas maneiras de ver o mesmo dado
 * (docs/componentes.md). Um botão só: clicar em qualquer parte troca. A dica explica a ação e
 * acompanha o cursor.
 */
export function criarAlternador<T extends string>(opcoes: {
  dica: string;
  opcoes: [OpcaoAlternador<T>, OpcaoAlternador<T>];
  ativa: T;
  aoMudar: (id: T) => void;
}): HTMLElement {
  const quadro = document.createElement("div");
  quadro.className = "alternador";
  const botao = document.createElement("button");
  botao.type = "button";
  botao.className = "alternador__botao";
  const pilula = document.createElement("span");
  pilula.className = "alternador__pilula";
  const partes = opcoes.opcoes.map((opcao) => {
    const parte = document.createElement("span");
    parte.className = "alternador__opcao";
    parte.textContent = opcao.rotulo;
    return parte;
  });
  pilula.append(...partes);
  botao.append(pilula);

  let ativa = opcoes.ativa;
  const marcar = () => {
    opcoes.opcoes.forEach((opcao, i) => partes[i].classList.toggle("alternador__opcao--ativa", opcao.id === ativa));
    const atual = opcoes.opcoes.find((o) => o.id === ativa)!;
    botao.setAttribute("aria-label", `${opcoes.dica}. ${atual.descricao}`);
  };
  marcar();

  const dica = criarDica();
  const conteudo = { titulo: opcoes.dica, linhas: [] };
  botao.addEventListener("click", () => {
    ativa = opcoes.opcoes[ativa === opcoes.opcoes[0].id ? 1 : 0].id;
    marcar();
    opcoes.aoMudar(ativa);
  });
  // No toque a dica não abre: o toque já troca, e o cartão só atrapalharia.
  botao.addEventListener("pointermove", (e) => {
    if (e.pointerType === "mouse") dica.mostrar(conteudo, pontoDoEvento(e, quadro));
  });
  botao.addEventListener("pointerleave", () => dica.esconder());
  botao.addEventListener("focus", () => {
    if (botao.matches(":focus-visible")) dica.mostrar(conteudo, { x: botao.offsetWidth, y: 0 });
  });
  quadro.append(botao, dica.elemento);
  ligarFechamento(quadro, () => dica.esconder());
  return quadro;
}
