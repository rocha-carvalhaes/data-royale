import { criarAbas } from "../componentes/aba.ts";
import { criarAviso, criarEsqueleto } from "../componentes/aviso.ts";
import { criarBotao } from "../componentes/botao.ts";
import { criarCartao, criarIndicador, criarResposta } from "../componentes/cartao.ts";
import { criarChip } from "../componentes/chip.ts";
import { criarGraficoElixir, porcento } from "../componentes/grafico-elixir.ts";
import { criarGraficoTrofeus } from "../componentes/grafico-trofeus.ts";
import { criarSelo } from "../componentes/selo.ts";
import { criarTabela } from "../componentes/tabela.ts";
import { agruparElixir, LIMITE_ELIXIR, taxaVitorias } from "../dados/elixir.ts";
import { carregarJogador, type DadosJogador } from "../dados/jogador.ts";
import { baixar, linhasParaJson, nomeDoArquivo } from "../dados/exportar.ts";
import { formatarData, formatarFuso, formatarNumero, plural, t } from "../i18n/index.ts";
import { enderecoInicial, raizDaPagina } from "./layout.ts";

const sinal = (n: number) => formatarNumero(n, { signDisplay: "exceptZero" });

function cabecalho(tag: string, dados?: DadosJogador): HTMLElement {
  const topo = document.createElement("header");
  topo.className = "pagina__topo";
  const h1 = document.createElement("h1");
  h1.className = "pagina__titulo";
  h1.textContent = t("jogador.titulo");
  const chips = document.createElement("div");
  chips.className = "pagina__chips";
  chips.append(criarChip(`#${tag}`));
  if (dados) chips.append(criarChip(plural("amostra", dados.batalhas)));
  const nova = criarBotao({ rotulo: t("jogador.nova"), variante: "sobre-fundo", aoClicar: () => location.assign(enderecoInicial()) });
  topo.append(h1, chips, nova);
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
    b.resultado ? criarSelo(b.resultado) : "",
    b.coroas !== null && b.coroasAdversario !== null ? `${b.coroas} × ${b.coroasAdversario}` : "",
    b.trofeus !== null ? formatarNumero(b.trofeus) : "",
    b.variacao !== null ? sinal(b.variacao) : "",
    formatarData(b.quando, true),
  ]);
  const cartao = criarCartao(t("tabela.titulo"), plural("mostradas", d.ultimas.length));
  cartao.append(
    criarTabela(
      t("tabela.titulo"),
      [
        { rotulo: t("coluna.resultado") },
        { rotulo: t("coluna.coroas"), numerica: true },
        { rotulo: t("coluna.trofeus"), numerica: true },
        { rotulo: t("coluna.variacao"), numerica: true },
        { rotulo: t("coluna.data") },
      ],
      linhas,
    ),
  );
  const nota = document.createElement("p");
  nota.className = "cartao__subtitulo";
  nota.textContent = t("tabela.fuso", { fuso: formatarFuso(d.ultimas.map((b) => b.quando)) });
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

/** Com menos que isso em um dos dois grupos comparados, a tela avisa que a amostra é pequena. */
const AMOSTRA_MINIMA = 10;

function painelAnalises(d: DadosJogador): HTMLElement {
  const painel = document.createElement("div");
  painel.className = "painel";
  if (!d.elixir) {
    painel.append(criarAviso({ tipo: "info", titulo: t("analise.elixir.titulo"), texto: t("analise.semdados") }));
    return painel;
  }
  const resumo = agruparElixir(d.elixir.faixas);
  const cartao = criarCartao(t("analise.elixir.titulo"), plural("amostra", resumo.total.n));
  cartao.append(
    criarResposta(
      t("analise.elixir.resposta", {
        limite: formatarNumero(LIMITE_ELIXIR),
        abaixo: porcento(taxaVitorias(resumo.abaixo)),
        batalhasAbaixo: plural("jogador.batalhas", resumo.abaixo.n),
        acima: porcento(taxaVitorias(resumo.acima)),
        batalhasAcima: plural("jogador.batalhas", resumo.acima.n),
      }),
    ),
  );
  if (Math.min(resumo.abaixo.n, resumo.acima.n) < AMOSTRA_MINIMA) {
    cartao.append(criarAviso({ tipo: "info", titulo: t("analise.amostrapequena") }));
  }
  const legenda = document.createElement("div");
  legenda.className = "pagina__chips";
  legenda.append(criarSelo("win"));
  if (resumo.total.draw) legenda.append(criarSelo("draw"));
  legenda.append(criarSelo("loss"));
  const nota = document.createElement("p");
  nota.className = "cartao__subtitulo";
  nota.textContent = t("analise.nota");
  cartao.append(legenda, criarGraficoElixir(resumo), nota);
  painel.append(cartao);
  return painel;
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
      ? criarAviso({ tipo: "info", titulo: t("estado.semdados.titulo"), texto: t("estado.semdados.texto") })
      : criarAviso({
          tipo: "erro",
          titulo: t("estado.erro.titulo"),
          texto: t("estado.erro.texto"),
          acao: criarBotao({ rotulo: t("estado.tentar"), variante: "secundario", aoClicar: () => void montarJogador(tag, abaInicial) }),
        });
  raiz.replaceChildren(cabecalho(tag), aviso);
}
