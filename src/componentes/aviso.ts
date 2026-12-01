export type TipoAviso = "info" | "erro";

/** Aviso com forma e texto (▼ erro, ■ informação); pode levar uma ação (botão do catálogo). */
export function criarAviso(opcoes: { tipo: TipoAviso; titulo: string; texto?: string; acao?: HTMLElement }): HTMLElement {
  const aviso = document.createElement("div");
  aviso.className = `aviso aviso--${opcoes.tipo}`;
  aviso.setAttribute("role", opcoes.tipo === "erro" ? "alert" : "status");
  const titulo = document.createElement("p");
  titulo.className = "aviso__titulo";
  titulo.textContent = `${opcoes.tipo === "erro" ? "▼" : "■"} ${opcoes.titulo}`;
  aviso.append(titulo);
  if (opcoes.texto) {
    const texto = document.createElement("p");
    texto.className = "aviso__texto";
    texto.textContent = opcoes.texto;
    aviso.append(texto);
  }
  if (opcoes.acao) aviso.append(opcoes.acao);
  return aviso;
}

/** Estado de carregamento: esqueleto com `aria-busy`. */
export function criarEsqueleto(rotulo: string): HTMLElement {
  const el = document.createElement("div");
  el.className = "esqueleto";
  el.setAttribute("role", "status");
  el.setAttribute("aria-busy", "true");
  el.setAttribute("aria-label", rotulo);
  for (let i = 0; i < 3; i++) {
    const linha = document.createElement("div");
    linha.className = "esqueleto__linha";
    el.append(linha);
  }
  return el;
}
