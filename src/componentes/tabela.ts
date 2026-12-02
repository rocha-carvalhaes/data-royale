import { criarDica, ligarFechamento, type ConteudoDica } from "./dica.ts";

export interface ColunaTabela {
  rotulo: string;
  /** Números ficam à direita, em fonte de número. */
  numerica?: boolean;
}

/**
 * Tabela com legenda. Rola na horizontal dentro do próprio quadro, nunca a página.
 *
 * Com `detalhes` (um por linha, `null` para a linha sem detalhe), cada linha abre uma dica: ao repousar o mouse,
 * ao tocar e pelo teclado. No teclado, Tab entra na tabela e as setas (Cima, Baixo, Home e End) percorrem as linhas.
 */
export function criarTabela(legenda: string, colunas: ColunaTabela[], linhas: (string | Node)[][], detalhes?: (ConteudoDica | null)[]): HTMLElement {
  const quadro = document.createElement("div");
  quadro.className = "tabela__quadro";
  const rolagem = document.createElement("div");
  rolagem.className = "tabela";
  rolagem.tabIndex = 0;
  rolagem.setAttribute("role", "region");
  rolagem.setAttribute("aria-label", legenda);
  const tabela = document.createElement("table");
  const cab = tabela.createTHead().insertRow();
  colunas.forEach((c) => {
    const th = document.createElement("th");
    th.scope = "col";
    th.textContent = c.rotulo;
    if (c.numerica) th.className = "tabela__num";
    cab.append(th);
  });
  const corpo = tabela.createTBody();
  const trs: HTMLTableRowElement[] = [];
  for (const linha of linhas) {
    const tr = corpo.insertRow();
    linha.forEach((celula, i) => {
      const td = tr.insertCell();
      if (colunas[i]?.numerica) td.className = "tabela__num";
      td.append(celula);
    });
    trs.push(tr);
  }
  rolagem.append(tabela);
  quadro.append(rolagem);

  if (detalhes?.some((d) => d !== null)) {
    const dica = criarDica({ fixa: true });
    const fechar = () => dica.esconder();
    const comDetalhe = trs.map((tr, i) => ({ tr, conteudo: detalhes[i] ?? null })).filter((x) => x.conteudo !== null);
    comDetalhe.forEach(({ tr, conteudo }, k) => {
      tr.classList.add("tabela__linha--detalhe");
      tr.tabIndex = k === 0 ? 0 : -1;
      tr.addEventListener("pointermove", (e) => {
        if (e.pointerType === "mouse") dica.mostrar(conteudo!, { x: e.clientX, y: e.clientY });
      });
      tr.addEventListener("click", (e) => dica.mostrar(conteudo!, { x: e.clientX, y: e.clientY }, (e as PointerEvent).pointerType === "touch"));
      tr.addEventListener("focus", () => {
        comDetalhe.forEach((x) => (x.tr.tabIndex = x.tr === tr ? 0 : -1));
        if (!tr.matches(":focus-visible")) return;
        const caixa = tr.getBoundingClientRect();
        dica.mostrar(conteudo!, { x: caixa.left + caixa.width / 2, y: caixa.top + caixa.height / 2 });
      });
      tr.addEventListener("keydown", (e) => {
        const destino = e.key === "ArrowDown" ? k + 1 : e.key === "ArrowUp" ? k - 1 : e.key === "Home" ? 0 : e.key === "End" ? comDetalhe.length - 1 : -1;
        if (destino < 0) return;
        e.preventDefault();
        comDetalhe[Math.max(0, Math.min(destino, comDetalhe.length - 1))].tr.focus();
      });
    });
    ligarFechamento(quadro, fechar);
    // A dica é fixa na janela: ao rolar a página ou a tabela, ela some.
    window.addEventListener("scroll", fechar, { passive: true });
    rolagem.addEventListener("scroll", fechar, { passive: true });
    quadro.append(dica.elemento);
  }
  return quadro;
}
