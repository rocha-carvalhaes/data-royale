import { criarListaTags } from "../componentes/lista-tags.ts";
import { alternarFixada, carregarTags, guardarTags, limparRecentes, registrarConsulta, remover, type TagSalva } from "../dados/recentes.ts";
import { enderecoDoJogador } from "./layout.ts";

/** Avisa as listas abertas (tela inicial e barra) de que a lista de tags mudou. */
const EVENTO = "data-royale:tags";

function salvar(lista: TagSalva[]): void {
  guardarTags(lista);
  document.dispatchEvent(new Event(EVENTO));
}

/** Registra a consulta (a tag vai para o início das recentes). Chamado quando a página do jogador carrega com dados. */
export function registrarTag(tag: string, nome: string | null): void {
  salvar(registrarConsulta(carregarTags(), tag, nome, Date.now()));
}

/** Fixa ou desafixa a tag. */
export function alternarTag(tag: string, nome: string | null): void {
  salvar(alternarFixada(carregarTags(), tag, nome, Date.now()));
}

/**
 * Lista de tags que se redesenha sozinha quando a lista muda em qualquer lugar da página. Na versão `compacta`
 * (sob o campo da barra) some quando não há nenhuma tag.
 */
export function criarListaViva(opcoes: { compacta?: boolean } = {}): HTMLElement {
  const quadro = document.createElement("div");
  const desenhar = () => {
    if (!quadro.isConnected && quadro.dataset.pronto) return document.removeEventListener(EVENTO, desenhar);
    const itens = carregarTags();
    quadro.hidden = Boolean(opcoes.compacta) && itens.length === 0;
    quadro.replaceChildren(
      criarListaTags({
        itens,
        compacta: opcoes.compacta,
        aoAbrir: (tag) => location.assign(enderecoDoJogador(tag)),
        aoFixar: (tag) => alternarTag(tag, null),
        aoRemover: (tag) => salvar(remover(carregarTags(), tag)),
        aoLimpar: () => salvar(limparRecentes(carregarTags())),
      }),
    );
  };
  document.addEventListener(EVENTO, desenhar);
  desenhar();
  quadro.dataset.pronto = "1";
  return quadro;
}
