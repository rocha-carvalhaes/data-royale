import assert from "node:assert/strict";
import { test } from "node:test";
import { converterValor, linhasParaJson, nomeDoArquivo } from "./exportar.ts";

test("converte tipos e trata vazios", () => {
  assert.equal(converterValor("crowns", "2"), 2);
  assert.equal(converterValor("elixir_leaked", "1.5"), 1.5);
  assert.equal(converterValor("elixir_leaked", ""), null);
  assert.equal(converterValor("is_ladder_tournament", "false"), false);
  assert.equal(converterValor("result", "win"), "win");
  assert.equal(converterValor("battle_time", "2026-11-28T12:00:00Z"), "2026-11-28T12:00:00Z");
});

test("listas viram vetores, com vazio como null dentro e [] quando não há nada", () => {
  assert.deepEqual(converterValor("deck_ids", "10;20;30"), [10, 20, 30]);
  assert.deepEqual(converterValor("deck_evolution_levels", "1;;2"), [1, null, 2]);
  assert.deepEqual(converterValor("princess_towers_hp", ""), []);
  assert.deepEqual(converterValor("deck_names", "A;B"), ["A", "B"]);
});

test("gera o JSON a partir das linhas", () => {
  const json = JSON.parse(linhasParaJson([{ crowns: "3", deck_ids: "1;2", result: "win", elixir_leaked: "" }]));
  assert.deepEqual(json, [{ crowns: 3, deck_ids: [1, 2], result: "win", elixir_leaked: null }]);
});

test("nome do arquivo", () => {
  assert.equal(nomeDoArquivo("P0Y8L2C", "csv"), "data-royale-P0Y8L2C.csv");
});
