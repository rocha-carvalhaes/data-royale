import { t } from "../i18n/index.ts";

export type Resultado = "win" | "loss" | "draw";

const FORMA: Record<Resultado, string> = { win: "▲", loss: "▼", draw: "■" };
const TEXTO = { win: "resultado.vitoria", loss: "resultado.derrota", draw: "resultado.empate" } as const;

/** Selo de resultado: cor, forma e texto juntos (a cor nunca é a única informação). */
export function criarSelo(resultado: Resultado): HTMLElement {
  const selo = document.createElement("span");
  selo.className = `selo selo--${resultado}`;
  selo.textContent = `${FORMA[resultado]} ${t(TEXTO[resultado])}`;
  return selo;
}
