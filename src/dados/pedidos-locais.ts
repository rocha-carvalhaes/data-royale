/** Parte pura do cadastro (sem config nem DOM), para testar no Node. */
const VALIDADE_MS = 48 * 3600 * 1000;

/** Pedidos feitos neste aparelho (tag -> quando), para a página lembrar que a pessoa já pediu. Texto puro, testável. */
export function lerPedidos(texto: string | null, agora: number): Record<string, number> {
  try {
    const bruto = JSON.parse(texto ?? "{}") as Record<string, unknown>;
    const saida: Record<string, number> = {};
    for (const [tag, quando] of Object.entries(bruto)) {
      if (typeof quando === "number" && agora - quando < VALIDADE_MS) saida[tag] = quando;
    }
    return saida;
  } catch {
    return {};
  }
}
