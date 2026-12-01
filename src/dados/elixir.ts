import type { FaixaElixir } from "./jogador.ts";

/** Limite entre "vazou pouco" e "vazou muito" na frase-resposta da aba Análises. */
export const LIMITE_ELIXIR = 4;
/** A partir daqui o vazamento vai todo para a última faixa. */
const FAIXA_FINAL = 10;
/** Faixas [de, ate) do gráfico, de 1 em 1 elixir; `ate` nulo reúne tudo de `de` para cima. */
const FAIXAS: { de: number; ate: number | null }[] = Array.from({ length: FAIXA_FINAL + 1 }, (_, de) => ({
  de,
  ate: de === FAIXA_FINAL ? null : de + 1,
}));

export interface Contagem {
  n: number;
  win: number;
  draw: number;
  loss: number;
}

export interface GrupoElixir extends Contagem {
  de: number;
  ate: number | null;
}

export interface ResumoVitorias {
  faixas: GrupoElixir[];
  abaixo: Contagem;
  acima: Contagem;
  total: Contagem;
}

function somar(linhas: FaixaElixir[]): Contagem {
  const soma: Contagem = { n: 0, win: 0, draw: 0, loss: 0 };
  for (const l of linhas) {
    soma[l.resultado] += l.n;
    soma.n += l.n;
  }
  return soma;
}

/** Taxa de vitórias de um grupo (empates contam no total); nula sem batalhas. */
export const taxaVitorias = (c: Contagem): number | null => (c.n ? c.win / c.n : null);

/** Agrupa as contagens por elixir inteiro nas faixas do gráfico e nos dois lados do limite. */
export function agruparElixir(linhas: FaixaElixir[]): ResumoVitorias {
  const entre = (de: number, ate: number | null) => somar(linhas.filter((l) => l.inicio >= de && (ate === null || l.inicio < ate)));
  return {
    faixas: FAIXAS.map((f) => ({ ...f, ...entre(f.de, f.ate) })),
    abaixo: entre(0, LIMITE_ELIXIR),
    acima: entre(LIMITE_ELIXIR, null),
    total: somar(linhas),
  };
}
