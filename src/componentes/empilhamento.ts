import type { ResultadoBatalha } from "../dados/jogador.ts";

/**
 * Ordem fixa das categorias em barras empilhadas, da base para o topo: vitória embaixo, empate no meio
 * e derrota em cima, em todas as barras (docs/identidade.md). Todo gráfico empilhado por resultado a usa.
 */
export const ORDEM_RESULTADOS: ResultadoBatalha[] = ["win", "draw", "loss"];
