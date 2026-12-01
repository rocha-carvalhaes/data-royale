// Rodar: npm test
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { CONTRASTE_MINIMO, hexParaRgb, melhorTexto, misturar, NIVEIS_DE_COR, nivelDeCor, razao } from "./contraste.ts";

const css = readFileSync(new URL("../tokens.css", import.meta.url), "utf8");

/** Tokens de cor de um tema, lidos do bloco `:root[data-tema="..."]` de src/tokens.css. */
function tokens(tema: "claro" | "escuro"): Record<string, string> {
  const bloco = css.split(`:root[data-tema="${tema}"] {`)[1].split("}")[0];
  return Object.fromEntries([...bloco.matchAll(/(--[\w-]+):\s*(#[0-9A-Fa-f]{6})/g)].map((m) => [m[1], m[2]]));
}

test("razão de contraste: preto sobre branco é 21 e a mistura segue a opacidade", () => {
  assert.equal(Math.round(razao([0, 0, 0], [255, 255, 255])), 21);
  assert.deepEqual(misturar([0, 0, 0], [255, 255, 255], 0.5), [128, 128, 128]);
  assert.deepEqual(hexParaRgb("#1DA544"), [29, 165, 68]);
  assert.deepEqual(hexParaRgb("#fff"), [255, 255, 255]);
  assert.deepEqual(hexParaRgb("#0e1628"), [14, 22, 40]);
  assert.throws(() => hexParaRgb("rgb(1, 2, 3)"));
});

test("degraus de cor: três níveis pela intensidade", () => {
  assert.deepEqual([nivelDeCor(0.1), nivelDeCor(0.5), nivelDeCor(1)], [...NIVEIS_DE_COR]);
});

test("matriz de placares: o texto de toda célula, em todos os degraus e nos dois temas, tem 4,5:1 ou mais", () => {
  const resultados = [
    ["--cor-vitoria-grafico", "--cor-sobre-vitoria"],
    ["--cor-derrota-grafico", "--cor-sobre-derrota"],
    ["--cor-empate", "--cor-sobre-empate"],
  ];
  for (const tema of ["claro", "escuro"] as const) {
    const t = tokens(tema);
    for (const [cor, sobre] of resultados) {
      for (const nivel of NIVEIS_DE_COR) {
        const fundo = misturar(hexParaRgb(t[cor]), hexParaRgb(t["--cor-superficie"]), nivel);
        const texto = melhorTexto(fundo, [t["--cor-texto"], t[sobre], t["--cor-superficie"]]);
        const r = razao(hexParaRgb(texto), fundo);
        assert.ok(r >= CONTRASTE_MINIMO, `${tema} ${cor} a ${nivel}: ${r.toFixed(2)}`);
      }
    }
  }
});
