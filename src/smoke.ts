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
    await conn.close();

    const grafico = Plot.plot({ marks: [Plot.dot([{ x: 1, y: 1 }], { x: "x", y: "y" })] });
    raiz.dataset.plot = grafico.tagName.toLowerCase();
  } catch (erro) {
    raiz.dataset.erro = String(erro);
  }
}
