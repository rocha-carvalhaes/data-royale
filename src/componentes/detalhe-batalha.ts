import type { Batalha } from "../dados/jogador.ts";
import { formatarData, formatarNumero, t } from "../i18n/index.ts";
import type { ConteudoDica } from "./dica.ts";

/** Linhas de cartas do confronto: sempre 8, o tamanho de um baralho. */
export const LINHAS_DE_CARTAS = 8;

const elixir = (v: number | null): string => (v === null ? "—" : formatarNumero(v, { maximumFractionDigits: 1 }));

function celula(classe: string, texto: string): HTMLElement {
  const c = document.createElement("span");
  c.className = classe;
  c.textContent = texto || "\u00A0"; // espaço que não quebra: a linha vazia mantém a altura
  return c;
}

/**
 * Confronto de uma batalha para a dica: o jogador à esquerda e o adversário à direita, com os nomes das cartas
 * empilhados (8 linhas, alinhados à esquerda e à direita) e, logo abaixo, o elixir vazado de cada um.
 * Nulo quando a batalha não traz nem as cartas nem o elixir.
 */
export function conteudoDaBatalha(b: Batalha): ConteudoDica | null {
  const temCartas = b.baralho.length > 0 || b.baralhoAdversario.length > 0;
  const temElixir = b.elixir !== null || b.elixirAdversario !== null;
  if (!temCartas && !temElixir) return null;
  const confronto = document.createElement("div");
  confronto.className = "confronto";
  confronto.append(celula("confronto__lado", t("quem.voce.marca")), celula("confronto__lado confronto__direita", t("quem.adversario.marca")));
  if (temCartas) {
    for (let i = 0; i < LINHAS_DE_CARTAS; i++) {
      confronto.append(celula("confronto__carta", b.baralho[i] ?? ""), celula("confronto__carta confronto__direita", b.baralhoAdversario[i] ?? ""));
    }
  }
  if (temElixir) {
    const titulo = celula("confronto__titulo", t("confronto.elixir"));
    confronto.append(titulo, celula("confronto__valor", elixir(b.elixir)), celula("confronto__valor confronto__direita", elixir(b.elixirAdversario)));
  }
  const partes = [
    temCartas ? `${t("quem.voce.marca")}: ${b.baralho.join(", ")}` : "",
    temCartas ? `${t("quem.adversario.marca")}: ${b.baralhoAdversario.join(", ")}` : "",
    temElixir ? `${t("confronto.elixir")}: ${t("quem.voce.marca")} ${elixir(b.elixir)}, ${t("quem.adversario.marca")} ${elixir(b.elixirAdversario)}` : "",
  ];
  return { titulo: formatarData(b.quando, true), linhas: [], extra: confronto, textoExtra: partes.filter(Boolean).join(". ") };
}
