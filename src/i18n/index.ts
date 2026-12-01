import { en } from "./en.ts";
import { es } from "./es.ts";
import { ptBR } from "./pt-BR.ts";

export type Chave = keyof typeof ptBR;
export type Idioma = "pt-BR" | "en" | "es";

const dicionarios: Record<Idioma, Record<Chave, string>> = { "pt-BR": ptBR, en, es };

/** Idioma pelo parâmetro ?lang= ou, na falta dele, pelo aparelho; pt-BR por padrão. */
export function detectarIdioma(busca: string, preferidos: readonly string[]): Idioma {
  const pedido = new URLSearchParams(busca).get("lang") ?? "";
  for (const candidato of [pedido, ...preferidos]) {
    const base = candidato.toLowerCase().split("-")[0];
    if (base === "pt") return "pt-BR";
    if (base === "en") return "en";
    if (base === "es") return "es";
  }
  return "pt-BR";
}

let atual: Idioma = "pt-BR";

export function definirIdioma(idioma: Idioma): void {
  atual = idioma;
  document.documentElement.lang = idioma;
}

export function t(chave: Chave): string {
  return dicionarios[atual][chave];
}
