export interface ColunaTabela {
  rotulo: string;
  /** Números ficam à direita, em fonte de número. */
  numerica?: boolean;
}

/** Tabela com legenda. Rola na horizontal dentro do próprio quadro, nunca a página. */
export function criarTabela(legenda: string, colunas: ColunaTabela[], linhas: (string | Node)[][]): HTMLElement {
  const quadro = document.createElement("div");
  quadro.className = "tabela";
  quadro.tabIndex = 0;
  quadro.setAttribute("role", "region");
  quadro.setAttribute("aria-label", legenda);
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
  for (const linha of linhas) {
    const tr = corpo.insertRow();
    linha.forEach((celula, i) => {
      const td = tr.insertCell();
      if (colunas[i]?.numerica) td.className = "tabela__num";
      td.append(celula);
    });
  }
  quadro.append(tabela);
  return quadro;
}
