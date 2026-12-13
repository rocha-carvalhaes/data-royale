/**
 * O formato do CSV que a página lê (issue #53). A fonte única é o contrato da ingestão, `contrato-csv.json`
 * (copiado para esta pasta; `formato.test.ts` confere que estas listas batem com ele). Coluna **obrigatória**
 * ausente = "o formato dos dados mudou"; coluna **opcional** ausente = dado não informado (a análise que
 * depende dela some, a página não quebra).
 */
export const COLUNAS_OBRIGATORIAS = ["battle_time", "result"] as const;
export const COLUNAS_OPCIONAIS = [
  "type",
  "crowns",
  "opponent_crowns",
  "starting_trophies",
  "trophy_change",
  "elixir_leaked",
  "opponent_elixir_leaked",
  "deck_names",
  "opponent_deck_names",
] as const;

/** Nomes das colunas, na primeira linha do CSV (sem BOM nem aspas: os nomes do contrato são simples). */
export function cabecalhoDoCsv(texto: string): string[] {
  const primeira = texto.replace(/^﻿/, "").split(/\r?\n/, 1)[0] ?? "";
  return primeira.split(",").map((c) => c.trim().replace(/^"|"$/g, ""));
}

export interface AvaliacaoFormato {
  ok: boolean;
  ausentesObrigatorias: string[];
  ausentesOpcionais: string[];
}

export function avaliarCabecalho(cabecalho: string[]): AvaliacaoFormato {
  const presentes = new Set(cabecalho);
  const ausentesObrigatorias = COLUNAS_OBRIGATORIAS.filter((c) => !presentes.has(c));
  return {
    ok: ausentesObrigatorias.length === 0,
    ausentesObrigatorias,
    ausentesOpcionais: COLUNAS_OPCIONAIS.filter((c) => !presentes.has(c)),
  };
}

/**
 * O SELECT que transforma o CSV na tabela `b` das análises. Coluna opcional ausente vira NULL, em vez de
 * derrubar a consulta; o caminho do arquivo é `jogador.csv`, registrado no DuckDB.
 */
export function montarSelectDasBatalhas(cabecalho: string[]): string {
  const tem = new Set(cabecalho);
  const ou = (coluna: string, expressao: string) => (tem.has(coluna) ? expressao : "NULL");
  // Nas batalhas de duelo competitivo o CSV traz `starting_trophies` = 1 (ou vazio): não são troféus (docs/decisoes.md, 007).
  const semTrofeus = tem.has("type") ? `"type" IN ('competitiveDuel')` : null;
  const soTrofeus = (expressao: string) => (semTrofeus ? `CASE WHEN ${semTrofeus} THEN NULL ELSE ${expressao} END` : expressao);
  const variacao = tem.has("trophy_change")
    ? tem.has("type")
      ? // O jogo não mostra ganho nem perda de troféus nas ranqueadas (docs/decisoes.md, 006).
        `CASE WHEN "type" IN ('pathOfLegend', 'competitiveDuel') THEN NULL ELSE TRY_CAST(nullif(trophy_change, '') AS INTEGER) END`
      : `TRY_CAST(nullif(trophy_change, '') AS INTEGER)`
    : "NULL";
  return `SELECT CAST(battle_time AS TIMESTAMP) AS t, nullif(result, '') AS resultado,
       ${ou("crowns", "TRY_CAST(nullif(crowns, '') AS INTEGER)")} AS coroas,
       ${ou("opponent_crowns", "TRY_CAST(nullif(opponent_crowns, '') AS INTEGER)")} AS coroas_adv,
       ${ou("starting_trophies", soTrofeus("TRY_CAST(nullif(starting_trophies, '') AS INTEGER)"))} AS trofeus,
       ${variacao} AS variacao,
       ${ou("elixir_leaked", "TRY_CAST(nullif(elixir_leaked, '') AS DOUBLE)")} AS elixir,
       ${ou("opponent_elixir_leaked", "TRY_CAST(nullif(opponent_elixir_leaked, '') AS DOUBLE)")} AS elixir_adv,
       ${ou("opponent_deck_names", "nullif(opponent_deck_names, '')")} AS cartas_adv,
       ${ou("deck_names", "nullif(deck_names, '')")} AS cartas_voce
FROM read_csv('jogador.csv', header = true, all_varchar = true)`;
}
