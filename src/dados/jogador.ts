import { DADOS_URL } from "../config.ts";

export type ResultadoBatalha = "win" | "loss" | "draw";

export interface Batalha {
  quando: Date;
  resultado: ResultadoBatalha | null;
  coroas: number | null;
  coroasAdversario: number | null;
  trofeus: number | null;
  variacao: number | null;
  adversario: string;
}

export interface PontoTrofeus {
  quando: Date;
  trofeus: number;
}

export interface DadosJogador {
  batalhas: number;
  vitorias: number;
  derrotas: number;
  empates: number;
  primeira: Date;
  ultima: Date;
  /** Troféus no começo da primeira batalha e depois da última; nulos se o CSV não os tiver. */
  trofeusInicio: number | null;
  trofeusFim: number | null;
  serie: PontoTrofeus[];
  ultimas: Batalha[];
  /** O arquivo como veio do bucket e as linhas em texto, para exportar. */
  csv: string;
  linhas: Record<string, string>[];
}

export type Carga = { tipo: "ok"; dados: DadosJogador } | { tipo: "sem-dados" } | { tipo: "erro" };

const num = (v: unknown): number | null => (v === null || v === undefined ? null : Number(v));

/** Baixa o CSV do jogador e consulta com o DuckDB-WASM, que só é carregado aqui. */
export async function carregarJogador(tag: string): Promise<Carga> {
  let texto: string;
  try {
    const resposta = await fetch(`${DADOS_URL}/jogador/${encodeURIComponent(tag)}.csv`);
    if (resposta.status === 404 || resposta.status === 403) return { tipo: "sem-dados" };
    if (!resposta.ok) return { tipo: "erro" };
    texto = await resposta.text();
  } catch {
    return { tipo: "erro" };
  }

  try {
    const { abrirBanco } = await import("./banco.ts");
    const db = await abrirBanco();
    const conn = await db.connect();
    await db.registerFileText("jogador.csv", texto);
    await conn.query(`CREATE TABLE b AS
      SELECT CAST(battle_time AS TIMESTAMP) AS t, nullif(result, '') AS resultado,
             TRY_CAST(nullif(crowns, '') AS INTEGER) AS coroas,
             TRY_CAST(nullif(opponent_crowns, '') AS INTEGER) AS coroas_adv,
             TRY_CAST(nullif(starting_trophies, '') AS INTEGER) AS trofeus,
             TRY_CAST(nullif(trophy_change, '') AS INTEGER) AS variacao,
             opponent_name AS adversario
      FROM read_csv('jogador.csv', header = true, all_varchar = true)`);
    const iso = "strftime(t, '%Y-%m-%dT%H:%M:%SZ')";
    const resumo = (
      await conn.query(`SELECT count(*) AS n,
        count(*) FILTER (WHERE resultado = 'win') AS v, count(*) FILTER (WHERE resultado = 'loss') AS d,
        count(*) FILTER (WHERE resultado = 'draw') AS e,
        strftime(min(t), '%Y-%m-%dT%H:%M:%SZ') AS primeira, strftime(max(t), '%Y-%m-%dT%H:%M:%SZ') AS ultima FROM b`)
    ).toArray()[0];
    const n = Number(resumo.n);
    if (n === 0) {
      await conn.close();
      return { tipo: "sem-dados" };
    }
    const serie = (await conn.query(`SELECT ${iso} AS t, trofeus FROM b WHERE trofeus IS NOT NULL ORDER BY b.t`)).toArray().map(
      (l) => ({ quando: new Date(String(l.t)), trofeus: Number(l.trofeus) }),
    );
    const fim = (await conn.query("SELECT trofeus + coalesce(variacao, 0) AS f FROM b WHERE trofeus IS NOT NULL ORDER BY t DESC LIMIT 1")).toArray()[0];
    const ultimas = (
      await conn.query(`SELECT ${iso} AS q, resultado, coroas, coroas_adv, trofeus, variacao, adversario FROM b ORDER BY t DESC LIMIT 20`)
    )
      .toArray()
      .map((l) => ({
        quando: new Date(String(l.q)),
        resultado: (l.resultado as ResultadoBatalha | null) ?? null,
        coroas: num(l.coroas),
        coroasAdversario: num(l.coroas_adv),
        trofeus: num(l.trofeus),
        variacao: num(l.variacao),
        adversario: String(l.adversario ?? ""),
      }));
    const linhas = (await conn.query("SELECT * FROM read_csv('jogador.csv', header = true, all_varchar = true) ORDER BY battle_time"))
      .toArray()
      .map((l) => Object.fromEntries(Object.entries(l.toJSON()).map(([c, v]) => [c, String(v ?? "")])));
    await conn.close();
    return {
      tipo: "ok",
      dados: {
        batalhas: n,
        vitorias: Number(resumo.v),
        derrotas: Number(resumo.d),
        empates: Number(resumo.e),
        primeira: new Date(String(resumo.primeira)),
        ultima: new Date(String(resumo.ultima)),
        trofeusInicio: serie.length ? serie[0].trofeus : null,
        trofeusFim: fim ? Number(fim.f) : null,
        serie,
        ultimas,
        csv: texto,
        linhas,
      },
    };
  } catch {
    return { tipo: "erro" };
  }
}
