import { validarTag } from "../componentes/tag.ts";

/** Uma tag guardada neste aparelho: consultada recentemente ou fixada pelo jogador. */
export interface TagSalva {
  tag: string;
  /** Nome do jogador, quando o arquivo de nome existia na hora da consulta. */
  nome: string | null;
  fixada: boolean;
  /** Quando foi consultada ou fixada pela última vez (ms desde 1970). */
  quando: number;
}

/** Quantas tags recentes (não fixadas) ficam guardadas. As fixadas não têm limite. */
export const MAX_RECENTES = 10;
const CHAVE = "data-royale-tags";

const maisNovasPrimeiro = (a: TagSalva, b: TagSalva): number => b.quando - a.quando;

/** Mantém todas as fixadas e as `MAX_RECENTES` recentes mais novas. */
export function aparar(lista: TagSalva[]): TagSalva[] {
  const fixadas = lista.filter((t) => t.fixada);
  const recentes = lista.filter((t) => !t.fixada).sort(maisNovasPrimeiro).slice(0, MAX_RECENTES);
  return [...fixadas, ...recentes].sort(maisNovasPrimeiro);
}

/** Registra uma consulta: a tag vai para o início, guarda o nome novo (ou o que já havia) e a fixação. */
export function registrarConsulta(lista: TagSalva[], tag: string, nome: string | null, agora: number): TagSalva[] {
  const atual = lista.find((t) => t.tag === tag);
  const nova: TagSalva = { tag, nome: nome ?? atual?.nome ?? null, fixada: atual?.fixada ?? false, quando: agora };
  return aparar([nova, ...lista.filter((t) => t.tag !== tag)]);
}

/** Fixa ou desafixa; uma tag que ainda não estava na lista entra já fixada. */
export function alternarFixada(lista: TagSalva[], tag: string, nome: string | null, agora: number): TagSalva[] {
  const atual = lista.find((t) => t.tag === tag);
  if (!atual) return aparar([{ tag, nome, fixada: true, quando: agora }, ...lista]);
  return aparar(lista.map((t) => (t.tag === tag ? { ...t, fixada: !t.fixada, nome: nome ?? t.nome } : t)));
}

export const remover = (lista: TagSalva[], tag: string): TagSalva[] => lista.filter((t) => t.tag !== tag);

/** Apaga as recentes e deixa as fixadas. */
export const limparRecentes = (lista: TagSalva[]): TagSalva[] => lista.filter((t) => t.fixada);

export const separar = (lista: TagSalva[]): { fixadas: TagSalva[]; recentes: TagSalva[] } => ({
  fixadas: lista.filter((t) => t.fixada).sort(maisNovasPrimeiro),
  recentes: lista.filter((t) => !t.fixada).sort(maisNovasPrimeiro),
});

export const estaFixada = (lista: TagSalva[], tag: string): boolean => lista.some((t) => t.tag === tag && t.fixada);

/** Valida o que veio do armazenamento: só entram itens com tag válida e campos do tipo certo. */
export function lerDoTexto(texto: string | null): TagSalva[] {
  try {
    const bruto: unknown = JSON.parse(texto ?? "[]");
    if (!Array.isArray(bruto)) return [];
    return aparar(
      bruto.flatMap((x: unknown) => {
        const i = x as Partial<TagSalva> | null;
        if (!i || typeof i.tag !== "string" || typeof i.quando !== "number") return [];
        const v = validarTag(i.tag);
        if (!v.ok || v.tag !== i.tag) return [];
        return [{ tag: i.tag, nome: typeof i.nome === "string" && i.nome ? i.nome : null, fixada: i.fixada === true, quando: i.quando }];
      }),
    );
  } catch {
    return [];
  }
}

/** Lê do aparelho; sem armazenamento (ou com dado estranho) a lista começa vazia. */
export function carregarTags(): TagSalva[] {
  try {
    return lerDoTexto(localStorage.getItem(CHAVE));
  } catch {
    return [];
  }
}

export function guardarTags(lista: TagSalva[]): void {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(lista));
  } catch {
    /* sem armazenamento: a lista vale só nesta visita */
  }
}
