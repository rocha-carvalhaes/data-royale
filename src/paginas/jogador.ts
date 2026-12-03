import { criarAbas } from "../componentes/aba.ts";
import { criarAviso, criarEsqueleto } from "../componentes/aviso.ts";
import { criarBotao } from "../componentes/botao.ts";
import { criarBotaoEstrela } from "../componentes/botao-estrela.ts";
import { criarCartao, criarIndicador } from "../componentes/cartao.ts";
import { criarChip } from "../componentes/chip.ts";
import { conteudoDaBatalha } from "../componentes/detalhe-batalha.ts";
import { criarGraficoTrofeus } from "../componentes/grafico-trofeus.ts";
import { criarSelo } from "../componentes/selo.ts";
import { criarTabela } from "../componentes/tabela.ts";
import { carregarJogador, type DadosJogador } from "../dados/jogador.ts";
import { carregarTags } from "../dados/recentes.ts";
import { baixar, linhasParaJson, nomeDoArquivo } from "../dados/exportar.ts";
import { formatarData, formatarDataHoraCurta, formatarFuso, formatarNumero, plural, t } from "../i18n/index.ts";
import { cadastroDisponivel } from "../dados/cadastro.ts";
import { painelAnalises } from "./analises.ts";
import { criarCadastro } from "./cadastro.ts";
import { raizDaPagina } from "./layout.ts";
import { alternarTag, registrarTag } from "./tags.ts";

const sinal = (n: number) => formatarNumero(n, { signDisplay: "exceptZero" });

/** "há 12 minutos", "há 3 horas" ou "agora", no idioma da página. */
export function haQuanto(quando: Date, agora: Date = new Date()): string {
  const min = Math.max(0, Math.floor((agora.getTime() - quando.getTime()) / 60000));
  const rtf = new Intl.RelativeTimeFormat(document.documentElement.lang || undefined, { numeric: "auto" });
  if (min < 60) return rtf.format(-min, "minute");
  if (min < 48 * 60) return rtf.format(-Math.floor(min / 60), "hour");
  return rtf.format(-Math.floor(min / 1440), "day");
}

/** Linha "Atualizado há 12 minutos" (nenhuma se o arquivo for antigo), que se atualiza sozinha a cada minuto. */
function linhaAtualizado(quando: Date): HTMLElement {
  const p = document.createElement("p");
  p.className = "pagina__atualizado";
  const pintar = () => {
    p.textContent = t("jogador.atualizado", { quando: haQuanto(quando) });
    if (!p.isConnected && timer !== undefined) clearInterval(timer);
  };
  const timer: ReturnType<typeof setInterval> | undefined = setInterval(pintar, 60000);
  pintar();
  return p;
}

/** Título da página, a estrela para fixar o jogador e os chips com o nome (se houver) e a tag. */
function cabecalho(tag: string, dados?: DadosJogador): HTMLElement {
  const topo = document.createElement("header");
  topo.className = "pagina__topo";
  const linha = document.createElement("div");
  linha.className = "pagina__titulo-linha";
  const h1 = document.createElement("h1");
  h1.className = "pagina__titulo";
  h1.textContent = t("jogador.titulo");
  linha.append(h1);
  if (dados) {
    linha.append(
      criarBotaoEstrela({
        marcada: carregarTags().some((x) => x.tag === tag && x.fixada),
        rotulo: t("jogador.fixar"),
        aoAlternar: () => alternarTag(tag, dados.nome),
      }),
    );
  }
  const chips = document.createElement("div");
  chips.className = "pagina__chips";
  if (dados?.nome) chips.append(criarChip(dados.nome));
  chips.append(criarChip(`#${tag}`));
  topo.append(...(dados?.coletadoEm ? [linhaAtualizado(dados.coletadoEm)] : []), linha, chips);
  return topo;
}

function painelResumo(d: DadosJogador): HTMLElement {
  const painel = document.createElement("div");
  painel.className = "painel";
  const taxa = d.batalhas ? d.vitorias / d.batalhas : 0;
  const indicadores = document.createElement("div");
  indicadores.className = "indicadores";
  indicadores.append(
    criarIndicador({ rotulo: t("kpi.vitorias"), valor: formatarNumero(d.vitorias), tom: "vitoria" }),
    criarIndicador({ rotulo: t("kpi.derrotas"), valor: formatarNumero(d.derrotas), tom: "derrota" }),
    criarIndicador({ rotulo: t("kpi.empates"), valor: formatarNumero(d.empates) }),
    criarIndicador({ rotulo: t("kpi.taxa"), valor: formatarNumero(taxa, { style: "percent", maximumFractionDigits: 1 }), tom: "voce" }),
  );
  if (d.trofeusFim !== null && d.trofeusInicio !== null) {
    indicadores.append(
      criarIndicador({ rotulo: t("kpi.trofeus"), valor: formatarNumero(d.trofeusFim), tom: "voce" }),
      criarIndicador({ rotulo: t("kpi.variacao"), valor: sinal(d.trofeusFim - d.trofeusInicio) }),
    );
  }
  const periodo = t("jogador.periodo", { de: formatarData(d.primeira), ate: formatarData(d.ultima) });
  const resumo = criarCartao(plural("jogador.batalhas", d.batalhas), periodo);
  resumo.append(indicadores);
  painel.append(resumo);

  if (d.serie.length >= 2) {
    const grafico = criarCartao(t("grafico.trofeus.titulo"), plural("amostra", d.serie.length));
    grafico.append(criarGraficoTrofeus(d.serie));
    painel.append(grafico);
  }
  return painel;
}

function painelBatalhas(d: DadosJogador): HTMLElement {
  const painel = document.createElement("div");
  painel.className = "painel";
  const linhas = d.ultimas.map((b) => [
    formatarDataHoraCurta(b.quando),
    b.resultado ? criarSelo(b.resultado) : "",
    b.coroas !== null && b.coroasAdversario !== null ? `${b.coroas} × ${b.coroasAdversario}` : "",
    b.trofeus !== null ? formatarNumero(b.trofeus) : "",
    b.variacao !== null ? sinal(b.variacao) : "",
  ]);
  const cartao = criarCartao(t("tabela.titulo"), plural("mostradas", d.ultimas.length));
  cartao.append(
    criarTabela(
      t("tabela.titulo"),
      [
        { rotulo: t("coluna.data") },
        { rotulo: t("coluna.resultado") },
        { rotulo: t("coluna.coroas"), numerica: true },
        { rotulo: t("coluna.trofeus"), numerica: true },
        { rotulo: t("coluna.variacao"), numerica: true },
      ],
      linhas,
      d.ultimas.map(conteudoDaBatalha),
    ),
  );
  const nota = document.createElement("p");
  nota.className = "cartao__subtitulo";
  nota.textContent = `${t("tabela.fuso", { fuso: formatarFuso(d.ultimas.map((b) => b.quando)) })} ${t("tabela.detalhe")}`;
  cartao.append(nota);
  painel.append(cartao);
  return painel;
}

/** Guarda a aba na URL (sem recarregar), para o link levar direto a ela. */
function lembrarAba(id: string): void {
  const url = new URL(location.href);
  url.searchParams.set("aba", id);
  history.replaceState(null, "", url);
}

function painelExportar(tag: string, d: DadosJogador): HTMLElement {
  const painel = document.createElement("div");
  painel.className = "painel";
  const cartao = criarCartao(t("exportar.titulo"), t("exportar.texto", { batalhas: plural("jogador.batalhas", d.batalhas) }));
  const acoes = document.createElement("div");
  acoes.className = "acoes";
  acoes.append(
    criarBotao({ rotulo: t("exportar.csv"), aoClicar: () => baixar(d.csv, nomeDoArquivo(tag, "csv"), "text/csv") }),
    criarBotao({
      rotulo: t("exportar.json"),
      variante: "secundario",
      aoClicar: () => baixar(linhasParaJson(d.linhas), nomeDoArquivo(tag, "json"), "application/json"),
    }),
  );
  cartao.append(acoes);
  painel.append(cartao);
  return painel;
}

/** Página do jogador: carrega o CSV, consulta e mostra os indicadores, o gráfico e as batalhas. */
export async function montarJogador(tag: string, abaInicial?: string): Promise<void> {
  const raiz = raizDaPagina();
  raiz.replaceChildren(cabecalho(tag), criarEsqueleto(t("estado.carregando")));
  const carga = await carregarJogador(tag);
  if (carga.tipo === "ok") {
    registrarTag(tag, carga.dados.nome);
    if (carga.dados.nome) document.title = `${carga.dados.nome} · ${document.title}`;
    const abas = criarAbas(
      [
        { id: "resumo", rotulo: t("aba.resumo"), painel: painelResumo(carga.dados) },
        { id: "batalhas", rotulo: t("aba.batalhas"), painel: painelBatalhas(carga.dados) },
        { id: "analises", rotulo: t("aba.analises"), painel: painelAnalises(carga.dados) },
        { id: "exportar", rotulo: t("aba.exportar"), painel: painelExportar(tag, carga.dados) },
      ],
      t("aba.lista"),
      { ativa: abaInicial, aoMudar: lembrarAba },
    );
    raiz.replaceChildren(cabecalho(tag, carga.dados), abas);
    return;
  }
  const aviso =
    carga.tipo === "sem-dados"
      ? cadastroDisponivel()
        ? criarCadastro(tag, () => void montarJogador(tag, abaInicial))
        : criarAviso({ tipo: "info", titulo: t("estado.semdados.titulo"), texto: t("estado.semdados.texto") })
      : carga.tipo === "formato"
        ? criarAviso({ tipo: "erro", titulo: t("estado.formato.titulo"), texto: t("estado.formato.texto") })
        : criarAviso({
          tipo: "erro",
          titulo: t("estado.erro.titulo"),
          texto: t("estado.erro.texto"),
          acao: criarBotao({ rotulo: t("estado.tentar"), variante: "secundario", aoClicar: () => void montarJogador(tag, abaInicial) }),
        });
  raiz.replaceChildren(cabecalho(tag), aviso);
}
