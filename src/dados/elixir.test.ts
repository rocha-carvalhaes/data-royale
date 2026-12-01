// Rodar: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { agruparElixir, taxaVitorias } from "./elixir.ts";

const resumo = agruparElixir([
  { inicio: 0, resultado: "win", n: 3 },
  { inicio: 1, resultado: "loss", n: 1 },
  { inicio: 2, resultado: "draw", n: 1 },
  { inicio: 3, resultado: "win", n: 1 },
  { inicio: 4, resultado: "loss", n: 2 },
  { inicio: 10, resultado: "win", n: 1 },
]);

test("agrupa em faixas de 1 elixir, com a última reunindo 10 ou mais", () => {
  assert.deepEqual(resumo.faixas.map((f) => f.n), [3, 1, 1, 1, 2, 0, 0, 0, 0, 0, 1]);
  assert.deepEqual([resumo.faixas[0].de, resumo.faixas[0].ate, resumo.faixas[10].ate], [0, 1, null]);
});

test("separa abaixo e a partir de 4 e soma o total", () => {
  assert.deepEqual(resumo.abaixo, { n: 6, win: 4, draw: 1, loss: 1 });
  assert.deepEqual(resumo.acima, { n: 3, win: 1, draw: 0, loss: 2 });
  assert.equal(resumo.total.n, 9);
});

test("taxa de vitórias conta empates no total e é nula sem batalhas", () => {
  assert.equal(taxaVitorias(resumo.abaixo), 4 / 6);
  assert.equal(taxaVitorias(resumo.faixas[5]), null);
  assert.equal(taxaVitorias(agruparElixir([]).total), null);
});
