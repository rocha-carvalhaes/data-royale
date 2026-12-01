// Rodar: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { normalizarTag, validarTag } from "./tag.ts";

test("normaliza: sem #, maiúsculas e O vira zero", () => {
  assert.equal(normalizarTag("  #p0y8l2c "), "P0Y8L2C");
  assert.equal(normalizarTag("##pOy"), "P0Y");
});

test("aceita tag válida", () => {
  assert.deepEqual(validarTag("#P0Y8L2C"), { ok: true, tag: "P0Y8L2C" });
  assert.deepEqual(validarTag("p0y8l2c"), { ok: true, tag: "P0Y8L2C" });
});

test("rejeita vazia", () => {
  assert.deepEqual(validarTag("   "), { ok: false, motivo: "vazia" });
  assert.deepEqual(validarTag("#"), { ok: false, motivo: "vazia" });
});

test("rejeita caracteres fora do conjunto e tamanhos absurdos", () => {
  assert.deepEqual(validarTag("#ABC123"), { ok: false, motivo: "invalida" });
  assert.deepEqual(validarTag("#P0"), { ok: false, motivo: "invalida" });
  assert.deepEqual(validarTag("#" + "P".repeat(16)), { ok: false, motivo: "invalida" });
  assert.deepEqual(validarTag("#P0Y 8L2"), { ok: false, motivo: "invalida" });
});
