// Rodar: npm test
import assert from "node:assert/strict";
import process from "node:process";
import { test } from "node:test";
import { formatarData, formatarFuso } from "./index.ts";

const batalha = new Date("2026-11-25T14:52:00Z");

test("mostra o horário no fuso do aparelho", () => {
  process.env.TZ = "America/Sao_Paulo";
  assert.match(formatarData(batalha, true), /11:52/);
  assert.equal(formatarFuso([batalha, batalha]), "GMT-3");
});

test("lista os dois fusos quando há horário de verão", () => {
  process.env.TZ = "Europe/Lisbon";
  assert.equal(formatarFuso([batalha, new Date("2026-07-01T12:00:00Z")]), "GMT+0, GMT+1");
});
