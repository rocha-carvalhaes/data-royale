import { criarBuscaTag } from "../componentes/busca-tag.ts";
import { criarCartao } from "../componentes/cartao.ts";
import { t } from "../i18n/index.ts";
import { enderecoDoJogador, raizDaPagina } from "./layout.ts";

/** Início: um campo de tag e o botão "Consultar", que leva à página do jogador. */
export function montarInicio(): void {
  const topo = document.createElement("header");
  topo.className = "pagina__topo";
  const titulo = document.createElement("h1");
  titulo.className = "pagina__titulo";
  titulo.textContent = "Data Royale";
  topo.append(titulo);
  const cartao = criarCartao();
  const descricao = document.createElement("p");
  descricao.className = "cartao__subtitulo";
  descricao.textContent = t("inicio.descricao");
  const busca = criarBuscaTag((tag) => {
    busca.definirCarregando(true);
    location.assign(enderecoDoJogador(tag));
  });
  cartao.append(descricao, busca.elemento);
  raizDaPagina().replaceChildren(topo, cartao);
}
