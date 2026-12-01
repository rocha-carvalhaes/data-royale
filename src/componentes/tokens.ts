/** Valor atual de um token de design (por exemplo, "--cor-voce"), para quem não lê CSS, como o gráfico. */
export function valorToken(nome: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(nome).trim();
}
