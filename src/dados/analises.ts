import type { Contagem } from "./elixir.ts";
import type { ResultadoBatalha } from "./jogador.ts";

/** Com menos batalhas que isso em um dos grupos comparados, a tela avisa que a amostra é pequena. */
export const AMOSTRA_MINIMA = 10;
/** Diferença (em pontos de taxa) abaixo da qual dois grupos são descritos como parecidos, não como achado. */
export const DIFERENCA_PARECIDA = 0.05;
/** Diferença de elixir vazado, até a qual os dois lados contam como parecidos. */
export const VAZAMENTO_PARECIDO = 1;
/** Uma carta só entra na análise se o jogador a enfrentou ao menos essas vezes. */
export const CARTA_MINIMA = 8;
/** Quantas cartas a lista mostra antes de "Ver todas". */
export const CARTAS_VISIVEIS = 5;
/** Máximo de barras do gráfico, mesmo em "Ver todas" (as que mais atrapalham vêm primeiro). */
export const CARTAS_MAXIMAS = 20;
/** Acima ou abaixo da taxa geral por mais que isso, a carta é "acima" ou "abaixo" da média. */
export const FOLGA_DA_CARTA = 0.1;
/** Máximo de coroas numa batalha. */
export const MAX_COROAS = 3;

export const contagemVazia = (): Contagem => ({ n: 0, win: 0, draw: 0, loss: 0 });

const taxa = (c: Contagem): number => c.win / c.n;

export function somarResultado(c: Contagem, resultado: ResultadoBatalha | null): void {
  if (resultado === null) return;
  c[resultado] += 1;
  c.n += 1;
}

/** Como duas taxas se comparam: sem batalhas em um dos lados, parecidas ou diferentes. */
export type Comparacao = "vazio" | "parecido" | "diferente";

export function compararGrupos(a: Contagem, b: Contagem): Comparacao {
  if (a.n === 0 || b.n === 0) return "vazio";
  return Math.abs(taxa(a) - taxa(b)) < DIFERENCA_PARECIDA ? "parecido" : "diferente";
}

/** Avisa quando algum dos dois grupos comparados tem poucas batalhas (grupo vazio não é "pequeno": a frase já o diz). */
export const amostraPequena = (a: Contagem, b: Contagem): boolean =>
  a.n > 0 && b.n > 0 && Math.min(a.n, b.n) < AMOSTRA_MINIMA;

// ---- Quem vazou mais ----

export type QuemVazou = "voce" | "parecido" | "adversario";

export interface VazamentoPareado {
  voce: number;
  adversario: number;
  resultado: ResultadoBatalha;
}

export function quemVazouMais(voce: number, adversario: number): QuemVazou {
  const diferenca = voce - adversario;
  if (diferenca > VAZAMENTO_PARECIDO) return "voce";
  if (diferenca < -VAZAMENTO_PARECIDO) return "adversario";
  return "parecido";
}

export function agruparQuemVazou(linhas: VazamentoPareado[]): Record<QuemVazou, Contagem> {
  const grupos = { voce: contagemVazia(), parecido: contagemVazia(), adversario: contagemVazia() };
  for (const l of linhas) somarResultado(grupos[quemVazouMais(l.voce, l.adversario)], l.resultado);
  return grupos;
}

// ---- Cartas do adversário ----

export interface CartaEnfrentada {
  nome: string;
  /** Batalhas em que o adversário a tinha no baralho. */
  n: number;
  vitorias: number;
}

export type TomDaCarta = "abaixo" | "parecida" | "acima";

export interface CartaClassificada extends CartaEnfrentada {
  taxa: number;
  tom: TomDaCarta;
}

/**
 * Limite superior (intervalo de 95 %, Wilson) da taxa de vitórias. A lista ordena por ele: uma carta sobe
 * quando, mesmo no melhor cenário, o jogador vence pouco contra ela. Assim 0 de 8 não passa 20 de 80 por acaso.
 */
export function limiteSuperior(vitorias: number, n: number): number {
  const z = 1.645;
  const p = vitorias / n;
  const d = 1 + (z * z) / n;
  return (p + (z * z) / (2 * n) + z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / d;
}

export function tomDaCarta(taxaCarta: number, taxaGeral: number): TomDaCarta {
  const dif = taxaCarta - taxaGeral;
  return dif < -FOLGA_DA_CARTA ? "abaixo" : dif > FOLGA_DA_CARTA ? "acima" : "parecida";
}

/** Cartas enfrentadas ao menos `minimo` vezes, das que mais atrapalham para as que menos (pelo limite superior da taxa: serve para escolher quais entram, não para a ordem das barras). */
export function selecionarCartas(cartas: CartaEnfrentada[], taxaGeral: number, minimo = CARTA_MINIMA): CartaClassificada[] {
  return cartas
    .filter((c) => c.n >= minimo)
    .map((c) => ({ ...c, taxa: c.vitorias / c.n, tom: tomDaCarta(c.vitorias / c.n, taxaGeral) }))
    .sort((a, b) => limiteSuperior(a.vitorias, a.n) - limiteSuperior(b.vitorias, b.n) || b.n - a.n || a.nome.localeCompare(b.nome));
}

/**
 * Ordem do gráfico: da menor taxa de vitórias para a maior (empate: mais batalhas primeiro). O limite superior
 * (`selecionarCartas`) só decide **quais** cartas entram; quem lê espera ver as barras em ordem de tamanho.
 */
export const ordenarPorTaxa = (cartas: CartaClassificada[]): CartaClassificada[] =>
  [...cartas].sort((a, b) => a.taxa - b.taxa || b.n - a.n || a.nome.localeCompare(b.nome));

/** Corta a lista ordenada no máximo de barras do gráfico. */
export const limitarCartas = (cartas: CartaClassificada[], maximo = CARTAS_MAXIMAS): CartaClassificada[] => cartas.slice(0, maximo);

// ---- Placares ----

export interface Placar {
  coroas: number;
  coroasAdversario: number;
}

/** Matriz [suas coroas][coroas do adversário], de 0 a 3 (o máximo do jogo). */
export function agruparPlacares(placares: Placar[]): number[][] {
  const m = Array.from({ length: MAX_COROAS + 1 }, () => new Array<number>(MAX_COROAS + 1).fill(0));
  for (const p of placares) m[Math.min(p.coroas, MAX_COROAS)][Math.min(p.coroasAdversario, MAX_COROAS)] += 1;
  return m;
}

export interface ResumoPlacares {
  total: number;
  vitorias: number;
  vitoriasPorUma: number;
  derrotas: number;
  derrotasPorUma: number;
}

export function resumirPlacares(m: number[][]): ResumoPlacares {
  const r: ResumoPlacares = { total: 0, vitorias: 0, vitoriasPorUma: 0, derrotas: 0, derrotasPorUma: 0 };
  m.forEach((linha, voce) =>
    linha.forEach((v, adv) => {
      r.total += v;
      if (voce > adv) {
        r.vitorias += v;
        if (voce - adv === 1) r.vitoriasPorUma += v;
      } else if (voce < adv) {
        r.derrotas += v;
        if (adv - voce === 1) r.derrotasPorUma += v;
      }
    }),
  );
  return r;
}

// ---- Horários ----

export type IdPeriodo = "madrugada" | "manha" | "tarde" | "noite";

export const PERIODOS: { id: IdPeriodo; de: number; ate: number }[] = [
  { id: "madrugada", de: 0, ate: 6 },
  { id: "manha", de: 6, ate: 12 },
  { id: "tarde", de: 12, ate: 18 },
  { id: "noite", de: 18, ate: 24 },
];

export interface Horario {
  quando: Date;
  resultado: ResultadoBatalha;
}

export interface PeriodoContado extends Contagem {
  id: IdPeriodo;
  de: number;
  ate: number;
}

/** Conta as batalhas por período do dia; `hora` devolve a hora local (0 a 23), a do aparelho por padrão. */
export function agruparPeriodos(horarios: Horario[], hora: (d: Date) => number = (d) => d.getHours()): PeriodoContado[] {
  const periodos = PERIODOS.map((p) => ({ ...p, ...contagemVazia() }));
  for (const h of horarios) {
    const periodo = periodos.find((p) => hora(h.quando) >= p.de && hora(h.quando) < p.ate)!;
    somarResultado(periodo, h.resultado);
  }
  return periodos;
}

export interface MelhorEPior {
  melhor: PeriodoContado;
  pior: PeriodoContado;
}

/** Melhor e pior períodos entre os que têm batalhas suficientes; nulo se houver menos de dois. */
export function melhorEPiorPeriodo(periodos: PeriodoContado[]): MelhorEPior | null {
  const validos = periodos.filter((p) => p.n >= AMOSTRA_MINIMA).sort((a, b) => taxa(b) - taxa(a));
  return validos.length >= 2 ? { melhor: validos[0], pior: validos[validos.length - 1] } : null;
}
