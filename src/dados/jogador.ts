import { DADOS_URL } from "../config.ts";

export type ResultadoBatalha = "win" | "loss" | "draw";

export interface Batalha {
  quando: Date;
  resultado: ResultadoBatalha | null;
  coroas: number | null;
  coroasAdversario: number | null;
  trofeus: number | null;
  variacao: number | null;
}

export interface PontoTrofeus {
  quando: Date;
  trofeus: number;
}

export interface ResumoElixir {
  /** Resultado do grupo; "todas" para o conjunto. */
  resultado: ResultadoBatalha | "todas";
  n: number;
  media: number;
  mediana: number;
  maximo: number;
}

export interface FaixaElixir {
  /** Faixa [inicio, inicio + 1) de elixir vazado; a última (10) reúne tudo de 10 para cima. */
  inicio: number;
  resultado: ResultadoBatalha;
  n: number;
}

/** Vazamento de elixir (elixir_leaked) das batalhas em que a API informou o valor. */
export interface DadosElixir {
  geral: ResumoElixir;
  porResultado: ResumoElixir[];
  faixas: FaixaElixir[];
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
  /** Nulo se o arquivo não tiver vazamento de elixir em nenhuma batalha. */
  elixir: DadosElixir | null;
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
             -- O jogo não mostra ganho nem perda de troféus nas ranqueadas (docs/decisoes.md, 006).
             CASE WHEN "type" = 'pathOfLegend' THEN NULL ELSE TRY_CAST(nullif(trophy_change, '') AS INTEGER) END AS variacao,
             TRY_CAST(nullif(elixir_leaked, '') AS DOUBLE) AS elixir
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
      await conn.query(`SELECT ${iso} AS q, resultado, coroas, coroas_adv, trofeus, variacao FROM b ORDER BY t DESC LIMIT 20`)
    )
      .toArray()
      .map((l) => ({
        quando: new Date(String(l.q)),
        resultado: (l.resultado as ResultadoBatalha | null) ?? null,
        coroas: num(l.coroas),
        coroasAdversario: num(l.coroas_adv),
        trofeus: num(l.trofeus),
        variacao: num(l.variacao),
      }));
    const linhas = (await conn.query("SELECT * FROM read_csv('jogador.csv', header = true, all_varchar = true) ORDER BY battle_time"))
      .toArray()
      .map((l) => Object.fromEntries(Object.entries(l.toJSON()).map(([c, v]) => [c, String(v ?? "")])));
    const resumirElixir = (r: Record<string, unknown>): ResumoElixir => ({
      resultado: r.resultado as ResumoElixir["resultado"],
      n: Number(r.n),
      media: Number(r.media),
      mediana: Number(r.mediana),
      maximo: Number(r.maximo),
    });
    const agregados = (
      await conn.query(`SELECT CASE WHEN GROUPING(resultado) = 1 THEN 'todas' ELSE coalesce(resultado, 'sem') END AS resultado, count(*) AS n, avg(elixir) AS media,
          median(elixir) AS mediana, max(elixir) AS maximo
        FROM b WHERE elixir IS NOT NULL GROUP BY GROUPING SETS ((resultado), ())`)
    ).toArray().map((l) => resumirElixir(l.toJSON()));
    const geral = agregados.find((a) => a.resultado === "todas");
    let elixir: DadosElixir | null = null;
    if (geral && geral.n > 0) {
      const faixas = (
        await conn.query(`SELECT least(CAST(floor(elixir) AS INTEGER), 10) AS inicio, resultado, count(*) AS n
          FROM b WHERE elixir IS NOT NULL AND resultado IN ('win', 'loss', 'draw') GROUP BY 1, 2 ORDER BY 1`)
      ).toArray().map((l) => ({ inicio: Number(l.inicio), resultado: l.resultado as ResultadoBatalha, n: Number(l.n) }));
      const ordem = ["win", "loss", "draw"];
      const porResultado = agregados
        .filter((a) => a.resultado === "win" || a.resultado === "loss" || a.resultado === "draw")
        .sort((a, b) => ordem.indexOf(a.resultado) - ordem.indexOf(b.resultado));
      elixir = { geral, porResultado, faixas };
    }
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
        elixir,
      },
    };
  } catch {
    return { tipo: "erro" };
  }
}
