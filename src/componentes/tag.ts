// Normalização e validação da tag do jogador, só no navegador. A página nunca chama a API:
// quem confirma que o jogador existe é a ingestão (clash-royale-ingestion#18).
// As tags usam um conjunto fixo de caracteres; o limite de tamanho (3 a 15) é uma margem larga
// e deve ser apertado depois de conferir tags reais.

export const CARACTERES_TAG = "0289PYLQGRJCUV";
const FORMATO = new RegExp(`^[${CARACTERES_TAG}]{3,15}$`);

/** Sem '#', em maiúsculas e com a letra O trocada por zero (a tag nunca tem a letra O). */
export function normalizarTag(entrada: string): string {
  return entrada.trim().replace(/^#+/, "").toUpperCase().replace(/O/g, "0");
}

export type ResultadoTag = { ok: true; tag: string } | { ok: false; motivo: "vazia" | "invalida" };

export function validarTag(entrada: string): ResultadoTag {
  const tag = normalizarTag(entrada);
  if (tag === "") return { ok: false, motivo: "vazia" };
  return FORMATO.test(tag) ? { ok: true, tag } : { ok: false, motivo: "invalida" };
}
