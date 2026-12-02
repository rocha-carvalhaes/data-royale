import { en } from "./en.ts";
import { es } from "./es.ts";
import { ptBR } from "./pt-BR.ts";

export type Chave = keyof typeof ptBR;
export type Idioma = "pt-BR" | "en" | "es";
/** Os idiomas da página, na ordem em que o seletor os mostra. */
export const IDIOMAS: Idioma[] = ["pt-BR", "en", "es"];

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

const CHAVE_IDIOMA = "data-royale-idioma";

/** Idioma que o jogador escolheu no seletor, guardado só como conveniência (a página funciona sem isso). */
export function idiomaLembrado(): string {
  try {
    return localStorage.getItem(CHAVE_IDIOMA) ?? "";
  } catch {
    return "";
  }
}

export function lembrarIdioma(idioma: Idioma): void {
  try {
    localStorage.setItem(CHAVE_IDIOMA, idioma);
  } catch {
    /* sem armazenamento: a escolha vale só pela URL */
  }
}

export function definirIdioma(idioma: Idioma): void {
  atual = idioma;
  document.documentElement.lang = idioma;
}

export function idiomaAtual(): Idioma {
  return atual;
}

/** Texto traduzido; `{nome}` é trocado pelos valores de `valores`. */
export function t(chave: Chave, valores: Record<string, string | number> = {}): string {
  return dicionarios[atual][chave].replace(/\{(\w+)\}/g, (_, nome: string) => String(valores[nome] ?? ""));
}

/** Plural pela regra do idioma: usa `<base>.um` e `<base>.outros`. */
export function plural(
  base: "jogador.batalhas" | "amostra" | "mostradas" | "secao.analises" | "analise.cartas.fora",
  n: number,
  valores: Record<string, string | number> = {},
): string {
  const categoria = new Intl.PluralRules(atual).select(n) === "one" ? "um" : "outros";
  return t(`${base}.${categoria}`, { ...valores, n: formatarNumero(n) });
}

export function formatarNumero(n: number, opcoes?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(atual, opcoes).format(n);
}

/** Data no idioma atual e no fuso do aparelho. */
export function formatarData(d: Date, comHora = false): string {
  return new Intl.DateTimeFormat(atual, {
    dateStyle: "medium",
    ...(comHora ? { timeStyle: "short" } : {}),
  }).format(d);
}

/** Dia, mês abreviado e hora, curtos ("1 dez, 13:45"), para a tabela de batalhas: no fuso do aparelho. */
export function formatarDataHoraCurta(d: Date): string {
  const texto = new Intl.DateTimeFormat(atual, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(d);
  return texto.replace(" de ", " ").replace(/\.(?=,|\s|$)/, "");
}

/** Data curta (dia e mês) no idioma atual, para os eixos dos gráficos. */
export function formatarDataCurta(d: Date): string {
  return new Intl.DateTimeFormat(atual, { day: "numeric", month: "short" }).format(d);
}

/** Diferença do fuso do aparelho para o UTC nas datas dadas (ex.: "GMT-3"); mais de uma se houver horário de verão. */
export function formatarFuso(datas: Date[]): string {
  const formato = new Intl.DateTimeFormat(atual, { timeZoneName: "shortOffset" });
  const fusos = datas.map((d) => formato.formatToParts(d).find((p) => p.type === "timeZoneName")?.value ?? "");
  return [...new Set(fusos)].join(", ");
}
