/** Endereço do bucket público com os CSV de cada jogador, sem barra no fim. Definido no build por VITE_DADOS_URL. */
export const DADOS_URL: string = (import.meta.env.VITE_DADOS_URL as string | undefined) ?? "";
