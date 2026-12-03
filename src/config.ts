/** Endereço do bucket público com os CSV de cada jogador, sem barra no fim. Definido no build por VITE_DADOS_URL. */
export const DADOS_URL: string = (import.meta.env.VITE_DADOS_URL as string | undefined) ?? "";

/** Endereço do endpoint que recebe pedidos de tag (Cloud Run) e chave pública do Turnstile. Sem os dois, a página não oferece o cadastro. */
export const CADASTRO_URL: string = ((import.meta.env.VITE_CADASTRO_URL as string | undefined) ?? "").replace(/\/$/, "");
export const TURNSTILE_CHAVE: string = (import.meta.env.VITE_TURNSTILE_CHAVE as string | undefined) ?? "";
/** Link de contato do rodapé e da FAQ (um `mailto:` ou um endereço). Sem ele, o rodapé só mostra a FAQ. */
export const CONTATO_URL: string = (import.meta.env.VITE_CONTATO_URL as string | undefined) ?? "";
