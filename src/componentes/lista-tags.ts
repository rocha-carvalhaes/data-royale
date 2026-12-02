import { separar, type TagSalva } from "../dados/recentes.ts";
import { t } from "../i18n/index.ts";
import { criarBotao } from "./botao.ts";
import { criarBotaoIcone } from "./botao-icone.ts";
import { criarBotaoEstrela } from "./botao-estrela.ts";

export interface OpcoesListaTags {
  itens: TagSalva[];
  /** Sem o botão de limpar e sem a mensagem de lista vazia (a lista que abre sob o campo da barra). */
  compacta?: boolean;
  aoAbrir: (tag: string) => void;
  aoFixar: (tag: string) => void;
  aoRemover: (tag: string) => void;
  aoLimpar?: () => void;
}

function secao(titulo: string, itens: TagSalva[], o: OpcoesListaTags): DocumentFragment {
  const fragmento = document.createDocumentFragment();
  const rotulo = document.createElement("h3");
  rotulo.className = "lista-tags__titulo";
  rotulo.textContent = titulo;
  const lista = document.createElement("ul");
  lista.className = "lista-tags__itens";
  for (const x of itens) {
    const li = document.createElement("li");
    li.className = "lista-tags__item";
    const abrir = document.createElement("button");
    abrir.type = "button";
    abrir.className = "lista-tags__abrir";
    const nome = document.createElement("strong");
    nome.textContent = x.nome ?? `#${x.tag}`;
    const tag = document.createElement("span");
    tag.textContent = x.nome ? `#${x.tag}` : t("recentes.semnome");
    abrir.append(nome, tag);
    abrir.addEventListener("click", () => o.aoAbrir(x.tag));
    li.append(
      abrir,
      criarBotaoEstrela({ marcada: x.fixada, rotulo: t("recentes.fixar", { tag: `#${x.tag}` }), aoAlternar: () => o.aoFixar(x.tag) }),
      criarBotaoIcone({ icone: "fechar", rotulo: t("recentes.remover", { tag: `#${x.tag}` }), aoClicar: () => o.aoRemover(x.tag) }),
    );
    lista.append(li);
  }
  fragmento.append(rotulo, lista);
  return fragmento;
}

/**
 * Tags consultadas e fixadas, guardadas só neste aparelho. Mostra as fixadas primeiro, depois as recentes; cada
 * item abre a página do jogador, e tem a estrela (fixar) e o ✕ (remover). Quem chama redesenha ao mudar a lista.
 */
export function criarListaTags(o: OpcoesListaTags): HTMLElement {
  const quadro = document.createElement("div");
  quadro.className = o.compacta ? "lista-tags lista-tags--compacta" : "lista-tags";
  const { fixadas, recentes } = separar(o.itens);
  if (o.itens.length === 0) {
    if (!o.compacta) {
      const vazio = document.createElement("p");
      vazio.className = "cartao__subtitulo";
      vazio.textContent = t("recentes.vazio");
      quadro.append(vazio);
    }
    return quadro;
  }
  if (fixadas.length) quadro.append(secao(t("recentes.fixadas"), fixadas, o));
  if (recentes.length) quadro.append(secao(t("recentes.recentes"), recentes, o));
  if (!o.compacta && recentes.length && o.aoLimpar) {
    quadro.append(criarBotao({ rotulo: t("recentes.limpar"), variante: "terciario", aoClicar: o.aoLimpar }));
  }
  return quadro;
}
