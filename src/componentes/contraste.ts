/** Contraste de texto sobre fundos misturados (células com transparência, por exemplo). WCAG 2.x. */

export type Rgb = [number, number, number];

/** Razão mínima para texto normal (AA). */
export const CONTRASTE_MINIMO = 4.5;

/** Lê "#RRGGBB" ou "#RGB" (o navegador devolve #fff no lugar de #FFFFFF ao ler uma variável CSS). */
export function hexParaRgb(hex: string): Rgb {
  const h = hex.trim().replace("#", "");
  const inteiro = h.length === 3 ? [...h].map((c) => c + c).join("") : h;
  const rgb = [0, 2, 4].map((i) => parseInt(inteiro.slice(i, i + 2), 16));
  if (inteiro.length !== 6 || rgb.some(Number.isNaN)) throw new Error(`Cor inválida: ${hex}`);
  return rgb as Rgb;
}

function luminancia([r, g, b]: Rgb): number {
  const [R, G, B] = [r, g, b].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * R + 0.7152 * G + 0.0722 * B;
}

/** Razão de contraste entre duas cores, de 1 a 21. */
export function razao(a: Rgb, b: Rgb): number {
  const [la, lb] = [luminancia(a), luminancia(b)];
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** Cor que resulta de pôr `frente` com a opacidade dada sobre `fundo`. */
export function misturar(frente: Rgb, fundo: Rgb, opacidade: number): Rgb {
  return frente.map((v, i) => Math.round(opacidade * v + (1 - opacidade) * fundo[i])) as Rgb;
}

/** Entre os candidatos (hex), o de maior contraste sobre o fundo. */
export function melhorTexto(fundo: Rgb, candidatos: string[]): string {
  return candidatos.reduce((melhor, c) => (razao(hexParaRgb(c), fundo) > razao(hexParaRgb(melhor), fundo) ? c : melhor));
}

/**
 * Intensidades das células da matriz de placares. São poucos degraus, e não uma escala contínua, porque nos
 * tons do meio nenhum texto dos tokens chega a 4,5:1 (um teste confere todos os degraus nos dois temas).
 */
export const NIVEIS_DE_COR = [0.25, 0.45, 0.85] as const;

/** Degrau de cor de uma célula, pela parte `intensidade` (de 0 a 1) do maior valor da matriz. */
export function nivelDeCor(intensidade: number): number {
  return intensidade <= 1 / 3 ? NIVEIS_DE_COR[0] : intensidade <= 2 / 3 ? NIVEIS_DE_COR[1] : NIVEIS_DE_COR[2];
}
