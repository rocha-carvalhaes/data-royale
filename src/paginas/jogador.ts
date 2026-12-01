import { criarAbas } from "../componentes/aba.ts";
import { criarAviso, criarEsqueleto } from "../componentes/aviso.ts";
import { criarBotao } from "../componentes/botao.ts";
import { criarCartao, criarIndicador } from "../componentes/cartao.ts";
import { criarChip } from "../componentes/chip.ts";
import { criarGraficoElixir } from "../componentes/grafico-elixir.ts";
import { criarGraficoTrofeus } from "../componentes/grafico-trofeus.ts";
import { criarSelo } from "../componentes/selo.ts";
import { criarTabela } from "../componentes/tabela.ts";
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
  if (dados) chips.append(criarChip(`n = ${formatarNumero(dados.batalhas)}`));
  const nova = criarBotao({ rotulo: t("jogador.nova"), variante: "sobre-fundo", aoClicar: () => location.assign(enderecoInicial()) });
  topo.append(h1, chips, nova);
  return topo;
}

function painelResumo(d: DadosJogador): HTMLElement {
  const painel = document.createElement("div");
  painel.className = "painel";
  const n = formatarNumero(d.batalhas);
  const taxa = d.batalhas ? d.vitorias / d.batalhas : 0;
  const indicadores = document.createElement("div");
  indicadores.className = "indicadores";
  indicadores.append(
    criarIndicador({ rotulo: t("kpi.vitorias"), valor: formatarNumero(d.vitorias), nota: `n = ${n}`, tom: "vitoria" }),
    criarIndicador({ rotulo: t("kpi.derrotas"), valor: formatarNumero(d.derrotas), nota: `n = ${n}`, tom: "derrota" }),
    criarIndicador({ rotulo: t("kpi.empates"), valor: formatarNumero(d.empates), nota: `n = ${n}` }),
    criarIndicador({ rotulo: t("kpi.taxa"), valor: formatarNumero(taxa, { style: "percent", maximumFractionDigits: 1 }), nota: `n = ${n}`, tom: "voce" }),
  );
  if (d.trofeusFim !== null && d.trofeusInicio !== null) {
    indicadores.append(
      criarIndicador({ rotulo: t("kpi.trofeus"), valor: formatarNumero(d.trofeusFim), tom: "voce" }),
      criarIndicador({ rotulo: t("kpi.variacao"), valor: sinal(d.trofeusFim - d.trofeusInicio), nota: `n = ${n}` }),
    );
  }
  const periodo = t("jogador.periodo", { de: formatarData(d.primeira), ate: formatarData(d.ultima) });
  const resumo = criarCartao(plural("jogador.batalhas", d.batalhas), periodo);
  resumo.append(indicadores);
  painel.append(resumo);

  if (d.serie.length >= 2) {
    const grafico = criarCartao(t("grafico.trofeus.titulo"), `n = ${formatarNumero(d.serie.length)}`);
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
  const cartao = criarCartao(t("tabela.titulo"), `n = ${formatarNumero(d.ultimas.length)}`);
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

const MEDIA = { maximumFractionDigits: 1 } as const;

function painelAnalises(d: DadosJogador): HTMLElement {
  const painel = document.createElement("div");
  painel.className = "painel";
  const el = d.elixir;
  if (!el) {
    painel.append(criarAviso({ tipo: "info", titulo: t("analise.elixir.titulo"), texto: t("analise.semdados") }));
    return painel;
  }
  const n = `n = ${formatarNumero(el.geral.n)}`;
  const resumo = criarCartao(t("analise.elixir.titulo"), t("analise.elixir.descricao"));
  const indicadores = document.createElement("div");
  indicadores.className = "indicadores";
  indicadores.append(
    criarIndicador({ rotulo: t("elixir.media"), valor: formatarNumero(el.geral.media, MEDIA), nota: n, tom: "voce" }),
    criarIndicador({ rotulo: t("elixir.mediana"), valor: formatarNumero(el.geral.mediana, MEDIA), nota: n }),
    criarIndicador({ rotulo: t("elixir.maximo"), valor: formatarNumero(el.geral.maximo, MEDIA), nota: n }),
  );
  resumo.append(indicadores);
  if (el.geral.n < 30) resumo.append(criarAviso({ tipo: "info", titulo: t("analise.amostrapequena") }));
  painel.append(resumo);

  const grafico = criarCartao(t("grafico.elixir.titulo"), n);
  const legenda = document.createElement("div");
  legenda.className = "pagina__chips";
  for (const r of el.porResultado) legenda.append(criarSelo(r.resultado as "win" | "loss" | "draw"));
  grafico.append(legenda, criarGraficoElixir(el));
  painel.append(grafico);

  const tabela = criarCartao(t("tabela.elixir.titulo"), n);
  tabela.append(
    criarTabela(
      t("tabela.elixir.titulo"),
      [
        { rotulo: t("coluna.resultado") },
        { rotulo: t("coluna.batalhas"), numerica: true },
        { rotulo: t("coluna.media"), numerica: true },
        { rotulo: t("coluna.mediana"), numerica: true },
      ],
      el.porResultado.map((r) => [
        criarSelo(r.resultado as "win" | "loss" | "draw"),
        formatarNumero(r.n),
        formatarNumero(r.media, MEDIA),
        formatarNumero(r.mediana, MEDIA),
      ]),
    ),
  );
  const nota = document.createElement("p");
  nota.className = "cartao__subtitulo";
  nota.textContent = t("analise.nota");
  tabela.append(nota);
  painel.append(tabela);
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
