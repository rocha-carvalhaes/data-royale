/** Cadastro de tag (issue #12): pedido ao endpoint, estado do pedido e captcha. O que acontece depois é da ingestão (`pedidos.py`). */
import { CADASTRO_URL, DADOS_URL, TURNSTILE_CHAVE } from "../config.ts";
import { lerPedidos } from "./pedidos-locais.ts";

export const cadastroDisponivel = (): boolean => Boolean(CADASTRO_URL && TURNSTILE_CHAVE);

/** Estado gravado pela ingestão em `status/<TAG>.json`. */
export type StatusPedido = "ativo" | "nao_encontrado" | "invalida" | "indisponivel";
export type ResultadoPedido = "recebido" | "limite" | "lotado" | "erro";

const ESTADOS: readonly string[] = ["ativo", "nao_encontrado", "invalida", "indisponivel"];
const CHAVE = "data-royale:pedidos";

export async function lerStatus(tag: string): Promise<StatusPedido | null> {
  try {
    const r = await fetch(`${DADOS_URL}/status/${encodeURIComponent(tag)}.json`, { cache: "no-store" });
    if (!r.ok) return null;
    const estado = ((await r.json()) as { status?: unknown } | null)?.status;
    return typeof estado === "string" && ESTADOS.includes(estado) ? (estado as StatusPedido) : null;
  } catch {
    return null;
  }
}

/** O JSON do jogador já foi publicado? É o sinal de que a primeira coleta terminou. */
export async function temArquivo(tag: string): Promise<boolean> {
  try {
    return (await fetch(`${DADOS_URL}/jogador/${encodeURIComponent(tag)}.json`, { cache: "no-store" })).ok;
  } catch {
    return false;
  }
}

/** Manda o pedido. 202/200: recebido; 429: passou do limite por origem; 503: capacidade cheia; o resto: erro. */
export async function enviarPedido(tag: string, token: string): Promise<ResultadoPedido> {
  try {
    const r = await fetch(`${CADASTRO_URL}/pedidos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tag, token }),
    });
    if (r.ok) return "recebido";
    if (r.status === 429) return "limite";
    if (r.status === 503) return "lotado";
    return "erro";
  } catch {
    return "erro";
  }
}

export function pedidoFeito(tag: string, agora = Date.now()): boolean {
  try {
    return tag in lerPedidos(localStorage.getItem(CHAVE), agora);
  } catch {
    return false;
  }
}

export function marcarPedido(tag: string, feito: boolean, agora = Date.now()): void {
  try {
    const todos = lerPedidos(localStorage.getItem(CHAVE), agora);
    if (feito) todos[tag] = agora;
    else delete todos[tag];
    localStorage.setItem(CHAVE, JSON.stringify(todos));
  } catch {
    /* sem armazenamento: a página só deixa de lembrar */
  }
}

interface Turnstile {
  render(el: HTMLElement, opcoes: Record<string, unknown>): string;
  execute(el: HTMLElement | string): void;
  remove(id: string): void;
}
declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

let carregandoScript: Promise<void> | null = null;
function carregarTurnstile(): Promise<void> {
  carregandoScript ??= new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => {
      carregandoScript = null;
      reject(new Error("turnstile"));
    };
    document.head.append(s);
  });
  return carregandoScript;
}

/** Roda o Turnstile (só interage com a pessoa se desconfiar) e devolve o token; rejeita se falhar. Só carrega depois do toque no botão. */
export async function obterToken(): Promise<string> {
  await carregarTurnstile();
  const turnstile = window.turnstile;
  if (!turnstile) throw new Error("turnstile");
  const lugar = document.createElement("div");
  document.body.append(lugar);
  try {
    return await new Promise<string>((resolve, reject) => {
      turnstile.render(lugar, {
        sitekey: TURNSTILE_CHAVE,
        execution: "execute",
        appearance: "interaction-only",
        callback: (token: string) => resolve(token),
        "error-callback": () => reject(new Error("turnstile")),
        "timeout-callback": () => reject(new Error("turnstile")),
      });
      turnstile.execute(lugar);
    });
  } finally {
    lugar.remove();
  }
}
