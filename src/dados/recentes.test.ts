// Rodar: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { alternarFixada, aparar, estaFixada, lerDoTexto, limparRecentes, MAX_RECENTES, registrarConsulta, remover, separar, type TagSalva } from "./recentes.ts";

const salva = (tagTexto: string, quando: number, fixada = false, nome: string | null = null): TagSalva => ({ tag: tagTexto, nome, fixada, quando });

test("consulta: a tag mais nova vai para o início e repetida não duplica", () => {
  let l: TagSalva[] = [];
  l = registrarConsulta(l, "2Q0YUJ09R", "Ana", 1);
  l = registrarConsulta(l, "9CUVPC089", null, 2);
  l = registrarConsulta(l, "2Q0YUJ09R", null, 3);
  assert.deepEqual(l.map((t) => t.tag), ["2Q0YUJ09R", "9CUVPC089"]);
  assert.equal(l[0].nome, "Ana", "mantém o nome que já havia quando o novo vem vazio");
});

test("recentes: no máximo 10, as mais novas; fixadas ficam além do limite", () => {
  const letras = "0289PYLQGRJCUV";
  const tags = Array.from({ length: 14 }, (_, i) => `P0Y8L2${letras[i]}`);
  let l: TagSalva[] = [];
  tags.forEach((t, i) => (l = registrarConsulta(l, t, null, i + 1)));
  assert.equal(l.length, MAX_RECENTES);
  assert.equal(l[0].tag, tags[13]);
  l = alternarFixada(l, tags[4], null, 100); // não estava mais na lista: entra fixada
  l = registrarConsulta(l, "2Q0YUJ09R", null, 101);
  assert.ok(estaFixada(l, tags[4]));
  assert.equal(l.filter((t) => !t.fixada).length, MAX_RECENTES);
});

test("fixar, desafixar, remover e limpar só as recentes", () => {
  let l = [salva("2Q0YUJ09R", 1), salva("9CUVPC089", 2), salva("P0Y8L2C", 3, true)];
  assert.deepEqual(separar(l).fixadas.map((t) => t.tag), ["P0Y8L2C"]);
  l = alternarFixada(l, "2Q0YUJ09R", null, 4);
  assert.ok(estaFixada(l, "2Q0YUJ09R"));
  l = alternarFixada(l, "2Q0YUJ09R", null, 5);
  assert.ok(!estaFixada(l, "2Q0YUJ09R"));
  assert.deepEqual(limparRecentes(l).map((t) => t.tag), ["P0Y8L2C"]);
  assert.equal(remover(l, "P0Y8L2C").length, 2);
  assert.ok(!remover(l, "P0Y8L2C").some((t) => t.tag === "P0Y8L2C"));
  assert.equal(aparar([]).length, 0);
});

test("leitura do armazenamento: ignora lixo, tag inválida e tipos errados", () => {
  assert.deepEqual(lerDoTexto(null), []);
  assert.deepEqual(lerDoTexto("não é json"), []);
  assert.deepEqual(lerDoTexto('{"a":1}'), []);
  const ok = lerDoTexto(JSON.stringify([{ tag: "2Q0YUJ09R", nome: "Ana", fixada: true, quando: 5 }, { tag: "abc!", quando: 1 }, { tag: "9CUVPC089", quando: "x" }, null]));
  assert.deepEqual(ok, [{ tag: "2Q0YUJ09R", nome: "Ana", fixada: true, quando: 5 }]);
});
