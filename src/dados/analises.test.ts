// Rodar: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  agruparPeriodos,
  agruparPlacares,
  agruparQuemVazou,
  amostraPequena,
  compararGrupos,
  limitarCartas,
  limiteSuperior,
  melhorEPiorPeriodo,
  ordenarPorTaxa,
  quemVazouMais,
  resumirPlacares,
  selecionarCartas,
} from "./analises.ts";

const c = (win: number, draw: number, loss: number) => ({ n: win + draw + loss, win, draw, loss });

test("compara grupos: vazio, parecido e diferente", () => {
  assert.equal(compararGrupos(c(0, 0, 0), c(3, 0, 2)), "vazio");
  assert.equal(compararGrupos(c(5, 0, 5), c(52, 0, 48)), "parecido");
  assert.equal(compararGrupos(c(5, 0, 5), c(7, 0, 3)), "diferente");
});

test("amostra pequena: só quando os dois grupos existem e um deles tem menos de 10", () => {
  assert.equal(amostraPequena(c(5, 0, 4), c(30, 0, 30)), true);
  assert.equal(amostraPequena(c(10, 0, 10), c(30, 0, 30)), false);
  assert.equal(amostraPequena(c(0, 0, 0), c(30, 0, 30)), false);
});

test("quem vazou mais: diferença de até 1 elixir é parecida", () => {
  assert.equal(quemVazouMais(5, 3), "voce");
  assert.equal(quemVazouMais(4, 3), "parecido");
  assert.equal(quemVazouMais(3, 4), "parecido");
  assert.equal(quemVazouMais(1, 4), "adversario");
  const g = agruparQuemVazou([
    { voce: 6, adversario: 2, resultado: "loss" },
    { voce: 2, adversario: 6, resultado: "win" },
    { voce: 3, adversario: 3, resultado: "win" },
  ]);
  assert.deepEqual([g.voce.n, g.parecido.n, g.adversario.n], [1, 1, 1]);
  assert.equal(g.adversario.win, 1);
});

test("cartas: mínimo de 8 batalhas, e a lista ordena pelo limite superior da taxa", () => {
  const lista = selecionarCartas(
    [
      { nome: "Rara", n: 7, vitorias: 0 },
      { nome: "Pouca", n: 8, vitorias: 3 },
      { nome: "Muita", n: 80, vitorias: 28 },
      { nome: "Boa", n: 20, vitorias: 18 },
    ],
    0.55,
  );
  assert.deepEqual(lista.map((x) => x.nome), ["Muita", "Pouca", "Boa"]);
  assert.deepEqual(lista.map((x) => x.tom), ["abaixo", "abaixo", "acima"]);
});

test("cartas: com poucas batalhas só uma taxa muito baixa sobe; com muitas, uma taxa menos extrema basta", () => {
  assert.ok(limiteSuperior(3, 8) > limiteSuperior(28, 80));
  assert.ok(limiteSuperior(0, 8) < limiteSuperior(28, 80));
});

test("placares: o máximo é 3 coroas e o resumo separa vitórias e derrotas por uma coroa", () => {
  const m = agruparPlacares([
    { coroas: 1, coroasAdversario: 0 },
    { coroas: 0, coroasAdversario: 1 },
    { coroas: 0, coroasAdversario: 3 },
    { coroas: 3, coroasAdversario: 0 },
    { coroas: 2, coroasAdversario: 2 },
  ]);
  assert.equal(m.length, 4);
  assert.equal(m[1][0], 1);
  assert.equal(m[0][3], 1);
  assert.deepEqual(resumirPlacares(m), { total: 5, vitorias: 2, vitoriasPorUma: 1, derrotas: 2, derrotasPorUma: 1 });
});

test("períodos do dia pela hora local e melhor/pior só com 10 batalhas ou mais", () => {
  const dia = (h: number, resultado: "win" | "loss") => ({ quando: new Date(2026, 0, 1, h), resultado });
  const horarios = [
    ...Array.from({ length: 10 }, () => dia(9, "win")),
    ...Array.from({ length: 10 }, (_, i) => dia(15, i < 4 ? "win" : "loss")),
    ...Array.from({ length: 3 }, () => dia(22, "win")),
  ];
  const periodos = agruparPeriodos(horarios);
  assert.deepEqual(periodos.map((p) => p.n), [0, 10, 10, 3]);
  const r = melhorEPiorPeriodo(periodos)!;
  assert.equal(r.melhor.id, "manha");
  assert.equal(r.pior.id, "tarde");
  assert.equal(melhorEPiorPeriodo(agruparPeriodos(horarios.slice(0, 10))), null);
});

test("cartas: o gráfico mostra no máximo 20 barras, as que mais atrapalham", () => {
  const muitas = Array.from({ length: 30 }, (_, i) => ({ nome: `Carta ${i}`, n: 10, vitorias: i % 10 }));
  const lista = selecionarCartas(muitas, 0.5);
  assert.equal(lista.length, 30);
  const mostradas = limitarCartas(lista);
  assert.equal(mostradas.length, 20);
  assert.deepEqual(mostradas, lista.slice(0, 20));
});

test("cartas: o limite superior escolhe quais entram, mas as barras vão da menor taxa para a maior", () => {
  // Dart Goblin (40 % em 10) fica atrás de Knight (42 % em 12) pelo limite superior, mas tem taxa menor.
  const lista = selecionarCartas(
    [
      { nome: "Arrows", n: 16, vitorias: 6 },
      { nome: "Mega Knight", n: 15, vitorias: 6 },
      { nome: "Knight", n: 12, vitorias: 5 },
      { nome: "Dart Goblin", n: 10, vitorias: 4 },
      { nome: "Skeleton Army", n: 10, vitorias: 5 },
    ],
    0.55,
  );
  assert.deepEqual(lista.map((c) => c.nome), ["Arrows", "Mega Knight", "Knight", "Dart Goblin", "Skeleton Army"]);
  const barras = ordenarPorTaxa(lista);
  assert.deepEqual(barras.map((c) => c.nome), ["Arrows", "Mega Knight", "Dart Goblin", "Knight", "Skeleton Army"]);
  assert.ok(barras.every((c, i) => i === 0 || barras[i - 1].taxa <= c.taxa));
});
