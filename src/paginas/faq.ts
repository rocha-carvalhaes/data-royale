import { criarBotao } from "../componentes/botao.ts";
import { criarCartao } from "../componentes/cartao.ts";
import { CONTATO_URL } from "../config.ts";
import { t } from "../i18n/index.ts";
import { raizDaPagina } from "./layout.ts";

/** Perguntas, na ordem em que aparecem; a de remoção leva o botão de contato. */
const PERGUNTAS = [
  ["faq.dados.p", "faq.dados.r"],
  ["faq.ultimas.p", "faq.ultimas.r"],
  ["faq.atualiza.p", "faq.atualiza.r"],
  ["faq.minha.p", "faq.minha.r"],
  ["faq.outros.p", "faq.outros.r"],
  ["faq.remover.p", "faq.remover.r"],
  ["faq.oficial.p", "faq.oficial.r"],
  ["faq.custa.p", "faq.custa.r"],
] as const;

/** Página de perguntas frequentes (`?faq=1`), só alcançada pelo link do rodapé. */
export function montarFaq(): void {
  const topo = document.createElement("header");
  topo.className = "pagina__topo";
  const h1 = document.createElement("h1");
  h1.className = "pagina__titulo";
  h1.textContent = t("faq.titulo");
  topo.append(h1);

  const lista = document.createElement("div");
  lista.className = "painel";
  for (const [p, r] of PERGUNTAS) {
    const cartao = criarCartao(t(p));
    const resposta = document.createElement("p");
    resposta.className = "cartao__texto";
    resposta.textContent = t(r);
    cartao.append(resposta);
    if (p === "faq.remover.p" && CONTATO_URL) {
      cartao.append(criarBotao({ rotulo: t("rodape.contato"), variante: "secundario", aoClicar: () => location.assign(CONTATO_URL) }));
    }
    lista.append(cartao);
  }
  raizDaPagina().replaceChildren(topo, lista);
  document.title = `${t("faq.titulo")} · ${document.title}`;
}
