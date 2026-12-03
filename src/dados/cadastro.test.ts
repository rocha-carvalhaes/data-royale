// Rodar: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { lerPedidos } from "./pedidos-locais.ts";

const H = 3600 * 1000;

test("pedidos: lembra por 48 horas e esquece depois", () => {
  const agora = 100 * H;
  const texto = JSON.stringify({ P0Y: agora - 47 * H, L2C: agora - 49 * H });
  assert.deepEqual(lerPedidos(texto, agora), { P0Y: agora - 47 * H });
});

test("pedidos: texto estragado ou ausente vira lista vazia", () => {
  assert.deepEqual(lerPedidos("{nao e json", 1), {});
  assert.deepEqual(lerPedidos(null, 1), {});
  assert.deepEqual(lerPedidos(JSON.stringify({ P0Y: "ontem", L2C: null }), 1), {});
});
