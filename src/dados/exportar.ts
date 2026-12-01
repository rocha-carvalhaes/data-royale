// Exportação do histórico de um jogador: o CSV é o próprio arquivo do bucket; o JSON é gerado
// aqui, em JavaScript, a partir das linhas (o JSON do DuckDB-WASM exige baixar uma extensão).

const INTEIROS = new Set([
  "game_mode_id", "arena_id", "league_number", "crowns", "opponent_crowns", "starting_trophies",
  "trophy_change", "king_tower_hp", "opponent_count", "opponent_starting_trophies", "opponent_trophy_change",
  "opponent_king_tower_hp",
]);
const DECIMAIS = new Set(["elixir_leaked", "opponent_elixir_leaked"]);
const BOOLEANOS = new Set(["is_ladder_tournament"]);
const LISTAS_NUMERICAS = new Set([
  "princess_towers_hp", "opponent_princess_towers_hp", "deck_ids", "deck_levels", "deck_evolution_levels",
  "opponent_deck_ids", "opponent_deck_levels", "opponent_deck_evolution_levels",
]);
const LISTAS_TEXTO = new Set(["deck_names", "opponent_deck_names"]);

/** Valor de uma coluna do CSV com o tipo certo: vazio vira null, números viram números, listas viram vetores. */
export function converterValor(coluna: string, texto: string): unknown {
  if (LISTAS_NUMERICAS.has(coluna)) return texto === "" ? [] : texto.split(";").map((v) => (v === "" ? null : Number(v)));
  if (LISTAS_TEXTO.has(coluna)) return texto === "" ? [] : texto.split(";");
  if (texto === "") return null;
  if (INTEIROS.has(coluna) || DECIMAIS.has(coluna)) {
    const n = Number(texto);
    return Number.isFinite(n) ? n : texto;
  }
  if (BOOLEANOS.has(coluna)) return texto === "true";
  return texto;
}

export function linhasParaJson(linhas: Record<string, string>[]): string {
  const convertidas = linhas.map((linha) => Object.fromEntries(Object.entries(linha).map(([c, v]) => [c, converterValor(c, v)])));
  return JSON.stringify(convertidas, null, 2);
}

export function nomeDoArquivo(tag: string, extensao: "csv" | "json"): string {
  return `data-royale-${tag}.${extensao}`;
}

/** Entrega o texto como download no navegador. */
export function baixar(texto: string, nome: string, tipo: string): void {
  const url = URL.createObjectURL(new Blob([texto], { type: `${tipo};charset=utf-8` }));
  const a = document.createElement("a");
  a.href = url;
  a.download = nome;
  document.body.append(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
