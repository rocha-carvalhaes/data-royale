/** Chip: rótulo curto em fonte de número, como a tag e o tamanho da amostra (n). */
export function criarChip(texto: string): HTMLElement {
  const chip = document.createElement("span");
  chip.className = "chip";
  chip.textContent = texto;
  return chip;
}
