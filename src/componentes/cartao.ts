export type TomIndicador = "vitoria" | "derrota" | "voce" | "neutro";

/** Cartão: superfície que agrupa um conteúdo. Título opcional em Titan One. */
export function criarCartao(titulo?: string, subtitulo?: HTMLElement | string): HTMLElement {
  const cartao = document.createElement("section");
  cartao.className = "cartao";
  if (titulo) {
    const h = document.createElement("h2");
    h.className = "cartao__titulo";
    h.textContent = titulo;
    cartao.append(h);
  }
  if (subtitulo) {
    const s = document.createElement("p");
    s.className = "cartao__subtitulo";
    if (typeof subtitulo === "string") s.textContent = subtitulo;
    else s.append(subtitulo);
    cartao.append(s);
  }
  return cartao;
}

/** Resposta: a frase que responde à pergunta do título do cartão, em destaque (docs/componentes.md). */
export function criarResposta(texto: string): HTMLElement {
  const p = document.createElement("p");
  p.className = "cartao__resposta";
  p.textContent = texto;
  return p;
}

/** Indicador: rótulo, número grande em fonte de número e uma nota (por exemplo, o tamanho da amostra). */
export function criarIndicador(opcoes: { rotulo: string; valor: string; nota?: string; tom?: TomIndicador }): HTMLElement {
  const el = document.createElement("div");
  el.className = `indicador indicador--${opcoes.tom ?? "neutro"}`;
  const rotulo = document.createElement("span");
  rotulo.className = "indicador__rotulo";
  rotulo.textContent = opcoes.rotulo;
  const valor = document.createElement("span");
  valor.className = "indicador__valor";
  valor.textContent = opcoes.valor;
  el.append(rotulo, valor);
  if (opcoes.nota) {
    const nota = document.createElement("span");
    nota.className = "indicador__nota";
    nota.textContent = opcoes.nota;
    el.append(nota);
  }
  return el;
}
