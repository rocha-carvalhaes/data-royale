import * as duckdb from "@duckdb/duckdb-wasm";
import duckdbWasmMvp from "@duckdb/duckdb-wasm/dist/duckdb-mvp.wasm?url";
import duckdbWorkerMvp from "@duckdb/duckdb-wasm/dist/duckdb-browser-mvp.worker.js?url";
import duckdbWasmEh from "@duckdb/duckdb-wasm/dist/duckdb-eh.wasm?url";
import duckdbWorkerEh from "@duckdb/duckdb-wasm/dist/duckdb-browser-eh.worker.js?url";
import * as Plot from "@observablehq/plot";

const BUNDLES: duckdb.DuckDBBundles = {
  mvp: { mainModule: duckdbWasmMvp, mainWorker: duckdbWorkerMvp },
  eh: { mainModule: duckdbWasmEh, mainWorker: duckdbWorkerEh },
};

/** Abre um banco DuckDB-WASM em memória. */
async function abrirBanco(): Promise<duckdb.AsyncDuckDB> {
  const bundle = await duckdb.selectBundle(BUNDLES);
  const worker = new Worker(bundle.mainWorker!);
  const db = new duckdb.AsyncDuckDB(new duckdb.VoidLogger(), worker);
  await db.instantiate(bundle.mainModule, bundle.pthreadWorker);
  return db;
}

/**
 * Prova que o SQL, a leitura e a exportação de CSV e JSON e o gráfico funcionam no navegador.
 * Não faz parte do produto. Parquet não é oferecido (decisão do usuário, 2026-11-30).
 */
export async function rodarSmoke(): Promise<void> {
  const raiz = document.documentElement;
  try {
    const db = await abrirBanco();
    const conn = await db.connect();
    const resultado = await conn.query("SELECT 6 * 7 AS resposta");
    raiz.dataset.sql = String(resultado.toArray()[0].resposta);

    // CSV: lê um texto e exporta o resultado.
    raiz.dataset.passo = "csv-ler";
    await db.registerFileText("dados.csv", "tag,vitorias\nA,3\nB,5\n");
    const csv = (await conn.query("SELECT sum(vitorias) AS total FROM read_csv_auto('dados.csv')")).toArray()[0];
    raiz.dataset.csv = String(csv.total);
    raiz.dataset.passo = "csv-escrever";
    await conn.query("COPY (SELECT * FROM read_csv_auto('dados.csv')) TO 'saida.csv' (FORMAT CSV, HEADER)");
    const saidaCsv = new TextDecoder().decode(await db.copyFileToBuffer("saida.csv")).trim().split("\n");
    raiz.dataset.csvSaida = String(saidaCsv.length);

    // JSON: gerado em JavaScript a partir do resultado da consulta. O JSON do próprio DuckDB
    // (read_json e COPY ... TO JSON) exige baixar uma extensão de extensions.duckdb.org.
    raiz.dataset.passo = "json-exportar";
    const linhas = (await conn.query("SELECT * FROM read_csv_auto('dados.csv')")).toArray().map((l) => l.toJSON());
    const texto = JSON.stringify(linhas, (_, v) => (typeof v === "bigint" ? Number(v) : v));
    raiz.dataset.jsonSaida = String(JSON.parse(texto).length);
    await conn.close();

    const grafico = Plot.plot({ marks: [Plot.dot([{ x: 1, y: 1 }], { x: "x", y: "y" })] });
    raiz.dataset.plot = grafico.tagName.toLowerCase();
  } catch (erro) {
    raiz.dataset.erro = String(erro);
  }
}
