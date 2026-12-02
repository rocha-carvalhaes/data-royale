import { DADOS_URL } from "../config.ts";
import type { CartaEnfrentada, Horario, Placar, VazamentoPareado } from "./analises.ts";

export type ResultadoBatalha = "win" | "loss" | "draw";

export interface Batalha {
  quando: Date;
  resultado: ResultadoBatalha | null;
  coroas: number | null;
  coroasAdversario: number | null;
  trofeus: number | null;
  variacao: number | null;
  /** Cartas do jogador e do adversário na batalha (vazias se o CSV não as trouxer). */
  baralho: string[];
  baralhoAdversario: string[];
  /** Elixir vazado de cada lado, quando a API informou. */
  elixir: number | null;
  elixirAdversario: number | null;
}

export interface PontoTrofeus {
  quando: Date;
  trofeus: number;
  resultado: ResultadoBatalha | null;
  variacao: number | null;
}

export interface FaixaElixir {
  /** Faixa [inicio, inicio + 1) de elixir vazado; a última (10) reúne tudo de 10 para cima. */
  inicio: number;
  resultado: ResultadoBatalha;
  n: number;
}

/** Vazamento de elixir (elixir_leaked) das batalhas em que a API informou o valor. */
export interface DadosElixir {
  faixas: FaixaElixir[];
}

export interface DadosJogador {
  /** Nome do jogador (arquivo `jogador/<TAG>.json`); nulo se o arquivo não existir. */
  nome: string | null;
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
  /** O mesmo, do adversário. */
  elixirAdversario: DadosElixir | null;
  /** Batalhas em que a API informou o vazamento dos dois lados. */
  vazamentos: VazamentoPareado[];
  /** Cartas do baralho do adversário, com quantas batalhas e vitórias contra cada uma. */
  cartas: CartaEnfrentada[];
  /** Batalhas em que o baralho do adversário foi informado. */
  baralhos: number;
  /** Coroas dos dois lados em cada batalha em que foram informadas. */
  placares: Placar[];
  /** Quando cada batalha começou e como terminou, para agrupar por hora no fuso do aparelho. */
  horarios: Horario[];
}

export type Carga = { tipo: "ok"; dados: DadosJogador } | { tipo: "sem-dados" } | { tipo: "erro" };

const num = (v: unknown): number | null => (v === null || v === undefined ? null : Number(v));

/** Nome do jogador, do arquivo publicado ao lado do CSV. Sem o arquivo (ou com erro), nulo: a página mostra só a tag. */
async function buscarNome(tag: string): Promise<string | null> {
  try {
    const resposta = await fetch(`${DADOS_URL}/jogador/${encodeURIComponent(tag)}.json`);
    if (!resposta.ok) return null;
    const json: unknown = await resposta.json();
    const nome = (json as { name?: unknown } | null)?.name;
    return typeof nome === "string" && nome.trim() ? nome.trim() : null;
  } catch {
    return null;
  }
}

/** Baixa o CSV do jogador e consulta com o DuckDB-WASM, que só é carregado aqui. */
export async function carregarJogador(tag: string): Promise<Carga> {
  const nomePromessa = buscarNome(tag);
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
             TRY_CAST(nullif(elixir_leaked, '') AS DOUBLE) AS elixir,
             TRY_CAST(nullif(opponent_elixir_leaked, '') AS DOUBLE) AS elixir_adv,
             nullif(opponent_deck_names, '') AS cartas_adv,
             nullif(deck_names, '') AS cartas_voce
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
    const serie = (await conn.query(`SELECT ${iso} AS t, trofeus, resultado, variacao FROM b WHERE trofeus IS NOT NULL ORDER BY b.t`)).toArray().map(
      (l) => ({
        quando: new Date(String(l.t)),
        trofeus: Number(l.trofeus),
        resultado: (l.resultado as ResultadoBatalha | null) ?? null,
        variacao: num(l.variacao),
      }),
    );
    const fim = (await conn.query("SELECT trofeus + coalesce(variacao, 0) AS f FROM b WHERE trofeus IS NOT NULL ORDER BY t DESC LIMIT 1")).toArray()[0];
    const ultimas = (
      await conn.query(`SELECT ${iso} AS q, resultado, coroas, coroas_adv, trofeus, variacao, cartas_voce, cartas_adv, elixir, elixir_adv
        FROM b ORDER BY t DESC LIMIT 20`)
    )
      .toArray()
      .map((l) => ({
        quando: new Date(String(l.q)),
        resultado: (l.resultado as ResultadoBatalha | null) ?? null,
        coroas: num(l.coroas),
        coroasAdversario: num(l.coroas_adv),
        trofeus: num(l.trofeus),
        variacao: num(l.variacao),
        baralho: l.cartas_voce ? String(l.cartas_voce).split(";") : [],
        baralhoAdversario: l.cartas_adv ? String(l.cartas_adv).split(";") : [],
        elixir: num(l.elixir),
        elixirAdversario: num(l.elixir_adv),
      }));
    const linhas = (await conn.query("SELECT * FROM read_csv('jogador.csv', header = true, all_varchar = true) ORDER BY battle_time"))
      .toArray()
      .map((l) => Object.fromEntries(Object.entries(l.toJSON()).map(([c, v]) => [c, String(v ?? "")])));
    const faixasDe = async (coluna: "elixir" | "elixir_adv"): Promise<DadosElixir | null> => {
      const faixas = (
        await conn.query(`SELECT least(CAST(floor(${coluna}) AS INTEGER), 10) AS inicio, resultado, count(*) AS n
          FROM b WHERE ${coluna} IS NOT NULL AND resultado IN ('win', 'loss', 'draw') GROUP BY 1, 2 ORDER BY 1`)
      ).toArray().map((l) => ({ inicio: Number(l.inicio), resultado: l.resultado as ResultadoBatalha, n: Number(l.n) }));
      return faixas.length ? { faixas } : null;
    };
    const elixir = await faixasDe("elixir");
    const elixirAdversario = await faixasDe("elixir_adv");
    const vazamentos = (
      await conn.query(`SELECT elixir, elixir_adv, resultado FROM b
        WHERE elixir IS NOT NULL AND elixir_adv IS NOT NULL AND resultado IN ('win', 'loss', 'draw')`)
    ).toArray().map((l) => ({ voce: Number(l.elixir), adversario: Number(l.elixir_adv), resultado: l.resultado as ResultadoBatalha }));
    const cartas = (
      await conn.query(`SELECT carta, count(*) AS n, count(*) FILTER (WHERE resultado = 'win') AS v
        FROM (SELECT unnest(string_split(cartas_adv, ';')) AS carta, resultado FROM b
              WHERE cartas_adv IS NOT NULL AND resultado IN ('win', 'loss', 'draw'))
        GROUP BY carta`)
    ).toArray().map((l) => ({ nome: String(l.carta), n: Number(l.n), vitorias: Number(l.v) }));
    const baralhos = Number(
      (await conn.query("SELECT count(*) AS n FROM b WHERE cartas_adv IS NOT NULL AND resultado IN ('win', 'loss', 'draw')")).toArray()[0].n,
    );
    const placares = (
      await conn.query("SELECT coroas, coroas_adv FROM b WHERE coroas IS NOT NULL AND coroas_adv IS NOT NULL")
    ).toArray().map((l) => ({ coroas: Number(l.coroas), coroasAdversario: Number(l.coroas_adv) }));
    const horarios = (
      await conn.query(`SELECT ${iso} AS q, resultado FROM b WHERE resultado IN ('win', 'loss', 'draw')`)
    ).toArray().map((l) => ({ quando: new Date(String(l.q)), resultado: l.resultado as ResultadoBatalha }));
    await conn.close();
    return {
      tipo: "ok",
      dados: {
        nome: await nomePromessa,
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
        elixirAdversario,
        vazamentos,
        cartas,
        baralhos,
        placares,
        horarios,
      },
    };
  } catch {
    return { tipo: "erro" };
  }
}
