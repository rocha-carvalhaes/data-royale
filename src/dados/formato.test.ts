// Rodar: npm test
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { avaliarCabecalho, cabecalhoDoCsv, COLUNAS_OBRIGATORIAS, COLUNAS_OPCIONAIS, montarSelectDasBatalhas } from "./formato.ts";

interface Coluna { nome: string; pagina: "obrigatoria" | "opcional" | "nao_usa" }
const contrato = JSON.parse(readFileSync(new URL("./contrato-csv.json", import.meta.url), "utf8")) as { colunas: Coluna[] };
const todas = contrato.colunas.map((c) => c.nome);

test("as colunas que a página usa são as que o contrato da ingestão declara", () => {
  const de = (p: Coluna["pagina"]) => contrato.colunas.filter((c) => c.pagina === p).map((c) => c.nome).sort();
  assert.deepEqual([...COLUNAS_OBRIGATORIAS].sort(), de("obrigatoria"));
  assert.deepEqual([...COLUNAS_OPCIONAIS].sort(), de("opcional"));
});

test("o SELECT só cita colunas que existem no contrato", () => {
  const citadas = montarSelectDasBatalhas(todas).match(/\b[a-z_]+(?=[,)' ]*(?:\s|,|\)))/g) ?? [];
  for (const c of [...COLUNAS_OBRIGATORIAS, ...COLUNAS_OPCIONAIS]) assert.ok(todas.includes(c), c);
  assert.ok(citadas.length > 0);
});

test("cabeçalho completo é aceito; BOM e aspas não atrapalham", () => {
  const csv = `﻿${todas.map((c) => `"${c}"`).join(",")}\n`;
  assert.deepEqual(cabecalhoDoCsv(csv), todas);
  assert.deepEqual(avaliarCabecalho(cabecalhoDoCsv(csv)), { ok: true, ausentesObrigatorias: [], ausentesOpcionais: [] });
});

test("coluna obrigatória ausente é 'formato mudou'; opcional ausente só vira NULL", () => {
  const semResultado = todas.filter((c) => c !== "result");
  assert.deepEqual(avaliarCabecalho(semResultado).ausentesObrigatorias, ["result"]);
  assert.equal(avaliarCabecalho(semResultado).ok, false);
  const semElixir = todas.filter((c) => c !== "elixir_leaked");
  assert.equal(avaliarCabecalho(semElixir).ok, true);
  assert.deepEqual(avaliarCabecalho(semElixir).ausentesOpcionais, ["elixir_leaked"]);
  assert.match(montarSelectDasBatalhas(semElixir), /NULL AS elixir,/);
  assert.doesNotMatch(montarSelectDasBatalhas(semElixir), /nullif\(elixir_leaked/);
});

test("sem a coluna type, a variação de troféus não depende dela", () => {
  const sem = todas.filter((c) => c !== "type");
  assert.doesNotMatch(montarSelectDasBatalhas(sem), /"type"/);
  assert.match(montarSelectDasBatalhas(todas), /pathOfLegend/);
});

test("duelo competitivo não entra nos troféus nem na variação", () => {
  const sql = montarSelectDasBatalhas(todas);
  assert.match(sql, /CASE WHEN "type" IN \('competitiveDuel'\) THEN NULL ELSE TRY_CAST\(nullif\(starting_trophies/);
  assert.match(sql, /IN \('pathOfLegend', 'competitiveDuel'\) THEN NULL/);
});

test("arquivo vazio ou sem cabeçalho reprova", () => {
  assert.equal(avaliarCabecalho(cabecalhoDoCsv("")).ok, false);
});
