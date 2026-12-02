import { idiomaAtual, lembrarIdioma, t } from "../i18n/index.ts";
import { criarBotaoIcone } from "./botao-icone.ts";
import { criarBuscaTag } from "./busca-tag.ts";
import { criarSeletorIdioma } from "./seletor-idioma.ts";

export interface OpcoesBarra {
  /** Endereço da tela inicial (a logo leva até ela). */
  inicio: string;
  /** Mostra a busca de tag (lupa no celular, campo aberto no computador); só nas páginas do jogador. */
  comBusca: boolean;
  /** Leva à página do jogador com essa tag. */
  aoConsultar: (tag: string) => void;
  /** Lista de tags recentes e fixadas, que abre sob o campo de busca (ver `criarListaViva`). */
  sugestoes: () => HTMLElement;
  /** Troca o idioma da página. */
  aoTrocarIdioma: (idioma: ReturnType<typeof idiomaAtual>) => void;
}

/**
 * Barra de navegação: a logo (que leva ao início), a busca de tag e o seletor de idioma. A logo já vem no
 * HTML, para a barra não pular enquanto o script carrega; aqui entram o endereço dela e os controles.
 * No celular a busca abre no lugar da logo e do idioma (Esc ou ✕ fecham); no computador o campo fica aberto.
 */
export function montarBarra(barra: HTMLElement, opcoes: OpcoesBarra): void {
  const logo = barra.querySelector<HTMLAnchorElement>(".nav__inicio");
  if (logo) {
    logo.href = opcoes.inicio;
    logo.setAttribute("aria-label", t("barra.inicio"));
  }
  if (opcoes.comBusca) {
    const busca = criarBuscaTag(
      (tag) => {
        busca.definirCarregando(true);
        opcoes.aoConsultar(tag);
      },
      { barra: true },
    );
    // O campo e a lista de tags recentes ficam juntos: a lista aparece enquanto o foco está dentro do conjunto.
    const caixa = document.createElement("div");
    caixa.className = "nav__busca";
    const sugestoes = opcoes.sugestoes();
    sugestoes.classList.add("nav__sugestoes");
    caixa.append(busca.elemento, sugestoes);
    const lupa = criarBotaoIcone({ icone: "busca", rotulo: t("barra.buscar"), aoClicar: () => abrir() });
    lupa.classList.add("nav__lupa");
    const fechar = criarBotaoIcone({ icone: "fechar", rotulo: t("barra.fecharbusca"), aoClicar: () => fecharBusca() });
    fechar.classList.add("nav__fechar");
    const entrada = busca.elemento.querySelector("input") as HTMLInputElement;
    const abrir = () => {
      barra.classList.add("nav--buscando");
      entrada.focus();
    };
    const fecharBusca = () => {
      barra.classList.remove("nav--buscando");
      lupa.focus();
    };
    caixa.addEventListener("keydown", (e) => {
      if (e.key === "Escape") fecharBusca();
    });
    barra.append(lupa, caixa, fechar);
  }
  barra.append(
    criarSeletorIdioma({
      atual: idiomaAtual(),
      aoEscolher: (id) => {
        lembrarIdioma(id);
        opcoes.aoTrocarIdioma(id);
      },
    }),
  );
}
