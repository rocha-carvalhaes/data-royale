import { criarAviso } from "../componentes/aviso.ts";
import { criarCartao, criarResposta } from "../componentes/cartao.ts";
import { criarGraficoCartas } from "../componentes/grafico-cartas.ts";
import { criarGraficoPlacares } from "../componentes/grafico-placares.ts";
import { criarGraficoResultados, porcento, type GrupoResultado } from "../componentes/grafico-resultados.ts";
import { criarSecoes, type DadosSecao } from "../componentes/secao.ts";
import { criarSelo } from "../componentes/selo.ts";
import {
  agruparPeriodos,
  agruparPlacares,
  agruparQuemVazou,
  amostraPequena,
  CARTA_MINIMA,
  CARTAS_VISIVEIS,
  limitarCartas,
  ordenarPorTaxa,
  compararGrupos,
  melhorEPiorPeriodo,
  resumirPlacares,
  selecionarCartas,
  VAZAMENTO_PARECIDO,
  type Comparacao,
} from "../dados/analises.ts";
import { agruparElixir, LIMITE_ELIXIR, taxaVitorias, type Contagem, type GrupoElixir } from "../dados/elixir.ts";
import type { DadosElixir, DadosJogador } from "../dados/jogador.ts";
import { formatarFuso, formatarNumero, idiomaAtual, plural, t } from "../i18n/index.ts";

const nomeFaixa = (f: GrupoElixir): string =>
  f.ate === null ? t("faixa.mais", { de: formatarNumero(f.de) }) : t("faixa.entre", { de: formatarNumero(f.de), ate: formatarNumero(f.ate) });

const legenda = (temEmpate: boolean): HTMLElement => {
  const quadro = document.createElement("div");
  quadro.className = "pagina__chips";
  quadro.append(criarSelo("win"));
  if (temEmpate) quadro.append(criarSelo("draw"));
  quadro.append(criarSelo("loss"));
  return quadro;
};

const nota = (texto: string): HTMLElement => {
  const p = document.createElement("p");
  p.className = "cartao__subtitulo";
  p.textContent = texto;
  return p;
};

interface Montagem {
  titulo: string;
  amostra: number;
  resposta: string;
  /** Aviso de amostra pequena, quando houver. */
  pequena?: boolean;
  /** Selos de resultado acima do gráfico (gráficos de barras empilhadas). */
  empate?: boolean;
  grafico: HTMLElement;
  nota?: string;
}

function montarCartao(m: Montagem): HTMLElement {
  const cartao = criarCartao(m.titulo, plural("amostra", m.amostra));
  cartao.append(criarResposta(m.resposta));
  if (m.pequena) cartao.append(criarAviso({ tipo: "info", titulo: t("analise.amostrapequena") }));
  if (m.empate !== undefined) cartao.append(legenda(m.empate));
  cartao.append(m.grafico);
  if (m.nota) cartao.append(nota(m.nota));
  return cartao;
}

/** Escolhe a frase conforme as taxas dos dois grupos: a normal, a de "parecidas" ou a de grupo vazio. */
function frase(
  comparacao: Comparacao,
  chaves: { resposta: Parameters<typeof t>[0]; parecida: Parameters<typeof t>[0]; vaziaA: Parameters<typeof t>[0]; vaziaB: Parameters<typeof t>[0] },
  a: Contagem,
  valores: Record<string, string | number>,
): string {
  if (comparacao === "vazio") return t(a.n === 0 ? chaves.vaziaA : chaves.vaziaB, valores);
  return t(comparacao === "parecido" ? chaves.parecida : chaves.resposta, valores);
}

/** Vazamento de elixir (seu ou do adversário): taxa de vitórias por faixa de 1 elixir. */
function cartaoVazamento(dados: DadosElixir, de: "voce" | "adversario"): HTMLElement {
  const resumo = agruparElixir(dados.faixas);
  const meu = de === "voce";
  const comparacao = compararGrupos(resumo.abaixo, resumo.acima);
  const valores = { limite: formatarNumero(LIMITE_ELIXIR), abaixo: porcento(taxaVitorias(resumo.abaixo)), acima: porcento(taxaVitorias(resumo.acima)) };
  const grupos: GrupoResultado[] = resumo.faixas.map((f) => ({
    ...f,
    marca: f.ate === null ? `${formatarNumero(f.de)}+` : formatarNumero(f.de),
    nome: nomeFaixa(f),
    titulo: t(meu ? "dica.elixir.titulo" : "dica.adversario.titulo", { faixa: nomeFaixa(f) }),
  }));
  return montarCartao({
    titulo: t(meu ? "analise.elixir.titulo" : "analise.adversario.titulo"),
    amostra: resumo.total.n,
    resposta: frase(
      comparacao,
      meu
        ? { resposta: "analise.elixir.resposta", parecida: "analise.elixir.parecida", vaziaA: "analise.elixir.vazia.abaixo", vaziaB: "analise.elixir.vazia.acima" }
        : { resposta: "analise.adversario.resposta", parecida: "analise.adversario.parecida", vaziaA: "analise.adversario.vazia.abaixo", vaziaB: "analise.adversario.vazia.acima" },
      resumo.abaixo,
      valores,
    ),
    pequena: amostraPequena(resumo.abaixo, resumo.acima),
    empate: resumo.total.draw > 0,
    grafico: criarGraficoResultados({
      grupos,
      rotuloX: t(meu ? "grafico.elixir.x" : "grafico.adversario.x"),
      descricao: (itens) => t(meu ? "grafico.elixir.alt" : "grafico.adversario.alt", { itens }),
    }),
    nota: t("analise.nota"),
  });
}

function cartaoQuemVazou(d: DadosJogador): HTMLElement | null {
  if (d.vazamentos.length === 0) return null;
  const q = agruparQuemVazou(d.vazamentos);
  const comparacao = compararGrupos(q.voce, q.adversario);
  const total = q.voce.n + q.parecido.n + q.adversario.n;
  const grupo = (c: Contagem, chave: "voce" | "parecido" | "adversario"): GrupoResultado => ({
    ...c,
    marca: t(`quem.${chave}.marca`),
    nome: t(`quem.${chave}.titulo`),
    titulo: t(`quem.${chave}.titulo`),
  });
  return montarCartao({
    titulo: t("analise.quem.titulo"),
    amostra: total,
    resposta: frase(
      comparacao,
      { resposta: "analise.quem.resposta", parecida: "analise.quem.parecida", vaziaA: "analise.quem.vazia.voce", vaziaB: "analise.quem.vazia.adversario" },
      q.voce,
      { voce: porcento(taxaVitorias(q.voce)), adversario: porcento(taxaVitorias(q.adversario)) },
    ),
    pequena: amostraPequena(q.voce, q.adversario),
    empate: q.voce.draw + q.parecido.draw + q.adversario.draw > 0,
    grafico: criarGraficoResultados({
      grupos: [grupo(q.voce, "voce"), grupo(q.parecido, "parecido"), grupo(q.adversario, "adversario")],
      rotuloX: t("grafico.quem.x"),
      descricao: (itens) => t("grafico.quem.alt", { itens }),
      espaco: 0.35,
    }),
    nota: t("analise.quem.nota", { limite: formatarNumero(VAZAMENTO_PARECIDO) }),
  });
}

function cartaoCartas(d: DadosJogador): HTMLElement | null {
  if (d.cartas.length === 0 || d.baralhos === 0) return null;
  const geral = d.vitorias / d.batalhas;
  const elegiveis = selecionarCartas(d.cartas, geral);
  const cartas = limitarCartas(elegiveis);
  const lista = new Intl.ListFormat(idiomaAtual(), { style: "long", type: "conjunction" });
  // As citadas são as de menor taxa entre as que a lista mostra (as mesmas, na mesma ordem, do alto do gráfico).
  const piores = ordenarPorTaxa(cartas.slice(0, CARTAS_VISIVEIS)).filter((c) => c.tom === "abaixo").slice(0, 3);
  const fora = d.cartas.length - elegiveis.length;
  const aviso = [
    fora > 0 ? plural("analise.cartas.fora", fora, { minimo: CARTA_MINIMA }) : "",
    elegiveis.length > cartas.length ? t("analise.cartas.limite", { n: formatarNumero(cartas.length), total: formatarNumero(elegiveis.length), minimo: CARTA_MINIMA }) : "",
    t("analise.cartas.nota"),
  ]
    .filter(Boolean)
    .join(" ");
  const resposta =
    cartas.length === 0
      ? t("analise.cartas.vazia", { minimo: CARTA_MINIMA })
      : piores.length === 0
        ? t("analise.cartas.nenhuma", { minimo: CARTA_MINIMA })
        : t("analise.cartas.resposta", { cartas: lista.format(piores.map((c) => `${c.nome} (${porcento(c.taxa)})`)) });
  const cartao = criarCartao(t("analise.cartas.titulo"), plural("amostra", d.baralhos));
  cartao.append(criarResposta(resposta));
  if (cartas.length > 0) cartao.append(criarGraficoCartas(cartas, geral, elegiveis.length > cartas.length));
  cartao.append(nota(aviso));
  return cartao;
}

function cartaoPlacares(d: DadosJogador): HTMLElement | null {
  if (d.placares.length === 0) return null;
  const matriz = agruparPlacares(d.placares);
  const r = resumirPlacares(matriz);
  const taxa = (parte: number, todas: number) => porcento(todas ? parte / todas : null);
  const resposta =
    r.derrotas === 0
      ? t("analise.placar.semderrotas", { vitorias: taxa(r.vitoriasPorUma, r.vitorias) })
      : r.vitorias === 0
        ? t("analise.placar.semvitorias", { derrotas: taxa(r.derrotasPorUma, r.derrotas) })
        : t("analise.placar.resposta", { derrotas: taxa(r.derrotasPorUma, r.derrotas), vitorias: taxa(r.vitoriasPorUma, r.vitorias) });
  const cartao = criarCartao(t("analise.placar.titulo"), plural("amostra", r.total));
  cartao.append(criarResposta(resposta), criarGraficoPlacares(matriz));
  return cartao;
}

function cartaoHorarios(d: DadosJogador): HTMLElement | null {
  if (d.horarios.length === 0) return null;
  const periodos = agruparPeriodos(d.horarios);
  const extremos = melhorEPiorPeriodo(periodos);
  const nome = (id: string) => t(`periodo.${id as "madrugada"}`);
  let resposta = t("analise.hora.poucas");
  let pequena = false;
  if (extremos) {
    const { melhor, pior } = extremos;
    const comparacao = compararGrupos(melhor, pior);
    resposta =
      comparacao === "parecido"
        ? t("analise.hora.parecida", { pior: porcento(taxaVitorias(pior)), melhor: porcento(taxaVitorias(melhor)) })
        : t("analise.hora.resposta", {
            melhor: nome(melhor.id).toLowerCase(),
            taxaMelhor: porcento(taxaVitorias(melhor)),
            pior: nome(pior.id).toLowerCase(),
            taxaPior: porcento(taxaVitorias(pior)),
          });
    pequena = amostraPequena(melhor, pior);
  }
  const grupos: GrupoResultado[] = periodos.map((p) => ({
    ...p,
    marca: nome(p.id),
    nome: nome(p.id),
    titulo: t("periodo.titulo", { nome: nome(p.id), de: p.de, ate: p.ate }),
  }));
  return montarCartao({
    titulo: t("analise.hora.titulo"),
    amostra: d.horarios.length,
    resposta,
    pequena,
    empate: periodos.some((p) => p.draw > 0),
    grafico: criarGraficoResultados({
      grupos,
      rotuloX: t("grafico.hora.x"),
      descricao: (itens) => t("grafico.hora.alt", { itens }),
      espaco: 0.3,
    }),
    nota: `${t("tabela.fuso", { fuso: formatarFuso(d.horarios.map((h) => h.quando)) })} ${t("analise.nota")}`,
  });
}

/** Aba Análises: seções Elixir, Cartas e Padrões; a seção sem dados não aparece. */
export function painelAnalises(d: DadosJogador): HTMLElement {
  const painel = document.createElement("div");
  painel.className = "painel";
  const secoes: { id: string; chave: "secao.elixir" | "secao.cartas" | "secao.padroes"; cartoes: (HTMLElement | null)[] }[] = [
    {
      id: "elixir",
      chave: "secao.elixir",
      cartoes: [d.elixir ? cartaoVazamento(d.elixir, "voce") : null, d.elixirAdversario ? cartaoVazamento(d.elixirAdversario, "adversario") : null, cartaoQuemVazou(d)],
    },
    { id: "cartas", chave: "secao.cartas", cartoes: [cartaoCartas(d)] },
    { id: "padroes", chave: "secao.padroes", cartoes: [cartaoPlacares(d), cartaoHorarios(d)] },
  ];
  const montadas: DadosSecao[] = secoes
    .map((s) => ({ id: s.id, titulo: t(s.chave), cartoes: s.cartoes.filter((c): c is HTMLElement => c !== null) }))
    .filter((s) => s.cartoes.length > 0)
    .map((s) => ({ ...s, quantidade: plural("secao.analises", s.cartoes.length) }));
  if (montadas.length === 0) {
    painel.append(criarAviso({ tipo: "info", titulo: t("aba.analises"), texto: t("analise.semdados") }));
    return painel;
  }
  painel.append(criarSecoes(montadas));
  return painel;
}
