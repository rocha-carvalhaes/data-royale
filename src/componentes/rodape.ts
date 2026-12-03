import { CONTATO_URL } from "../config.ts";
import { idiomaAtual, t } from "../i18n/index.ts";

/** Links discretos abaixo do aviso do rodapé: a FAQ e, se configurado, o contato. */
export function montarLinksDoRodape(rodape: HTMLElement, enderecoFaq: string): void {
  const nav = document.createElement("nav");
  nav.className = "rodape__links";
  nav.lang = idiomaAtual();
  nav.setAttribute("aria-label", t("rodape.lista"));
  const faq = document.createElement("a");
  faq.href = enderecoFaq;
  faq.textContent = t("rodape.faq");
  nav.append(faq);
  if (CONTATO_URL) {
    const contato = document.createElement("a");
    contato.href = CONTATO_URL;
    contato.textContent = t("rodape.contato");
    nav.append(contato);
  }
  rodape.append(nav);
}
