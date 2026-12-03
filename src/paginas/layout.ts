import { definirIdioma, detectarIdioma, idiomaLembrado, type Idioma } from "../i18n/index.ts";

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

export function enderecoDaFaq(): string {
  const p = parametrosFixos();
  p.set("faq", "1");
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

/** Idioma da página. O aviso do rodapé fica só no texto original em inglês (index.html), em todos os idiomas. */
export function iniciarPagina(): void {
  // Ordem: ?lang= da URL, a escolha lembrada do seletor e, por fim, as línguas do aparelho.
  definirIdioma(detectarIdioma(location.search, [idiomaLembrado(), ...navigator.languages]));
}
