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

/** Prova que o SQL roda no navegador e que o Plot gera um gráfico. Não faz parte do produto. */
export async function rodarSmoke(): Promise<void> {
  const raiz = document.documentElement;
  try {
    const db = await abrirBanco();
    const conn = await db.connect();
    const resultado = await conn.query("SELECT 6 * 7 AS resposta");
    raiz.dataset.sql = String(resultado.toArray()[0].resposta);

    // Parquet: gera um arquivo no próprio navegador, pega os bytes (como numa exportação)
    // e lê de volta (como num arquivo baixado).
    raiz.dataset.passo = "parquet-escrever";
    await conn.query("COPY (SELECT range AS n, 'carta' || range AS nome FROM range(5)) TO 'teste.parquet' (FORMAT PARQUET)");
    raiz.dataset.passo = "parquet-bytes";
    const parquet = await db.copyFileToBuffer("teste.parquet");
    const tamanhoParquet = parquet.length; // o registro abaixo transfere o buffer para o worker e o esvazia aqui
    raiz.dataset.passo = "parquet-ler";
    await db.registerFileBuffer("lido.parquet", parquet);
    const lido = (await conn.query("SELECT count(*) AS n, sum(n) AS soma FROM 'lido.parquet'")).toArray()[0];
    raiz.dataset.parquet = `${lido.n}:${lido.soma}:${tamanhoParquet > 0 ? "bytes" : "vazio"}`;

    // CSV: lê um texto e exporta o resultado.
    raiz.dataset.passo = "csv-ler";
    await db.registerFileText("dados.csv", "tag,vitorias\nA,3\nB,5\n");
    const csv = (await conn.query("SELECT sum(vitorias) AS total FROM read_csv_auto('dados.csv')")).toArray()[0];
    raiz.dataset.csv = String(csv.total);
    raiz.dataset.passo = "csv-escrever";
    await conn.query("COPY (SELECT * FROM read_csv_auto('dados.csv')) TO 'saida.csv' (FORMAT CSV, HEADER)");
    const saida = new TextDecoder().decode(await db.copyFileToBuffer("saida.csv")).trim().split("\n");
    raiz.dataset.csvSaida = String(saida.length);
    await conn.close();

    const grafico = Plot.plot({ marks: [Plot.dot([{ x: 1, y: 1 }], { x: "x", y: "y" })] });
    raiz.dataset.plot = grafico.tagName.toLowerCase();
  } catch (erro) {
    raiz.dataset.erro = String(erro);
  }
}
