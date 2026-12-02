import { definirIdioma, detectarIdioma, idiomaLembrado, t, type Idioma } from "../i18n/index.ts";

export const raizDaPagina = (): HTMLElement => document.getElementById("app") as HTMLElement;

/** Parâmetros que acompanham a navegação (idioma escolhido pela URL). */
export function parametrosFixos(): URLSearchParams {
  const p = new URLSearchParams();
  const lang = new URLSearchParams(location.search).get("lang");
  if (lang) p.set("lang", lang);
  return p;
}

export function enderecoDoJogador(tag: string): string {
  const p = parametrosFixos();
  p.set("jogador", tag);
  return `?${p.toString()}`;
}

export function enderecoInicial(): string {
  const p = parametrosFixos().toString();
  return p ? `?${p}` : location.pathname;
}

/** Troca o idioma pela URL (`?lang=`), mantendo o resto do endereço (jogador e aba), e recarrega a página. */
export function trocarIdioma(idioma: Idioma): void {
  const url = new URL(location.href);
  url.searchParams.set("lang", idioma);
  location.assign(url);
}

/** Idioma, tradução do aviso do rodapé (o texto original em inglês fica no HTML). */
export function iniciarPagina(): void {
  // Ordem: ?lang= da URL, a escolha lembrada do seletor e, por fim, as línguas do aparelho.
  definirIdioma(detectarIdioma(location.search, [idiomaLembrado(), ...navigator.languages]));
  const aviso = document.getElementById("aviso");
  if (aviso && document.documentElement.lang !== "en" && !aviso.querySelector("[data-traducao]")) {
    const p = document.createElement("p");
    p.dataset.traducao = "";
    p.append(`${t("aviso.traducao")} `);
    const link = document.createElement("a");
    link.href = "https://www.supercell.com/fan-content-policy";
    link.textContent = "www.supercell.com/fan-content-policy";
    p.append(link, ".");
    aviso.append(p);
  }
}
