/** Dica (tooltip): cartão que acompanha o cursor com as quantidades de um item. Abre com mouse, toque e teclado. */
export interface ConteudoDica {
  titulo: string;
  linhas: { rotulo: string; valor: string }[];
  /** Bloco próprio (por exemplo, o confronto de uma batalha), depois das linhas. */
  extra?: Node;
  /** O mesmo bloco em texto corrido, para o leitor de tela. */
  textoExtra?: string;
}

/** Posição em px dentro do elemento posicionado que contém a dica. */
export interface Ponto {
  x: number;
  y: number;
}

export interface Dica {
  elemento: HTMLElement;
  /** Mostra junto de `ponto`; `acima` põe o cartão por cima (no toque, para o dedo não cobrir). */
  mostrar(conteudo: ConteudoDica, ponto: Ponto, acima?: boolean): void;
  esconder(): void;
}

const FOLGA = 14;

/** Ponto do cursor ou do toque, relativo a `referencia`. */
export function pontoDoEvento(e: MouseEvent, referencia: Element): Ponto {
  const caixa = referencia.getBoundingClientRect();
  return { x: e.clientX - caixa.left, y: e.clientY - caixa.top };
}

/** Texto corrido da dica, para o leitor de tela. */
export const textoDaDica = (c: ConteudoDica): string =>
  [c.titulo, ...c.linhas.map((l) => `${l.rotulo}: ${l.valor}`), ...(c.textoExtra ? [c.textoExtra] : [])].join(". ");

function paragrafo(classe: string, texto: string): HTMLElement {
  const p = document.createElement("span");
  p.className = classe;
  p.textContent = texto;
  return p;
}

/**
 * `fixa`: a dica fica presa à janela (`position: fixed`) e o ponto é em coordenadas da janela. Serve a quadros
 * altos, como a tabela de batalhas, em que a janela acaba antes do quadro. Fecha ao rolar a página.
 */
export function criarDica(opcoes: { fixa?: boolean } = {}): Dica {
  const fixa = opcoes.fixa ?? false;
  const elemento = document.createElement("div");
  elemento.className = fixa ? "dica dica--fixa" : "dica";
  elemento.setAttribute("role", "status");
  elemento.hidden = true;
  return {
    elemento,
    mostrar(conteudo, ponto, acima = false) {
      elemento.replaceChildren(paragrafo("dica__titulo", conteudo.titulo));
      for (const linha of conteudo.linhas) {
        const el = document.createElement("div");
        el.className = "dica__linha";
        el.append(paragrafo("dica__rotulo", linha.rotulo), paragrafo("dica__valor", linha.valor));
        elemento.append(el);
      }
      if (conteudo.extra) elemento.append(conteudo.extra);
      elemento.hidden = false;
      const { offsetWidth: largura, offsetHeight: altura } = elemento;
      const pai = fixa ? null : (elemento.offsetParent as HTMLElement | null);
      const larguraDoPai = fixa ? window.innerWidth : (pai?.clientWidth ?? largura);
      const alturaDoPai = fixa ? window.innerHeight : (pai?.clientHeight ?? altura);
      // À direita do cursor; sem espaço, à esquerda; nunca para fora dos lados.
      let x = ponto.x + FOLGA;
      if (x + largura > larguraDoPai) x = ponto.x - FOLGA - largura;
      // Presa à janela, a dica não encosta na borda da tela.
      const margem = fixa ? FOLGA / 2 : 0;
      x = Math.max(margem, Math.min(x, larguraDoPai - largura - margem));
      const cabeAcima = ponto.y - FOLGA - altura >= 0;
      const passaEmbaixo = ponto.y + FOLGA + altura > alturaDoPai;
      const y = cabeAcima && (acima || passaEmbaixo) ? ponto.y - FOLGA - altura : ponto.y + FOLGA;
      elemento.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
    },
    esconder() {
      elemento.hidden = true;
    },
  };
}

/** Fecha com Esc, ao tirar o mouse ou o foco do quadro e ao tocar fora dele. */
export function ligarFechamento(quadro: HTMLElement, fechar: () => void): void {
  quadro.addEventListener("keydown", (e) => {
    if (e.key === "Escape") fechar();
  });
  quadro.addEventListener("pointerleave", (e) => {
    if (e.pointerType === "mouse") fechar();
  });
  quadro.addEventListener("focusout", fechar);
  const controle = new AbortController();
  document.addEventListener(
    "pointerdown",
    (e) => {
      if (!quadro.isConnected) controle.abort();
      else if (!quadro.contains(e.target as Node)) fechar();
    },
    { signal: controle.signal },
  );
}
