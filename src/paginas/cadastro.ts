import { criarAviso, criarEsqueleto } from "../componentes/aviso.ts";
import { criarBotao, definirCarregando } from "../componentes/botao.ts";
import { enviarPedido, lerStatus, marcarPedido, obterToken, pedidoFeito, temArquivo, type ResultadoPedido } from "../dados/cadastro.ts";
import { t } from "../i18n/index.ts";

const CONFERE_A_CADA_MS = 60_000;

/**
 * Convite para guardar o histórico de uma tag que ainda não tem dados (issue #12). Devolve na hora um esqueleto e o
 * troca pelo estado certo: convite, "na fila", "não achamos" ou "indisponível". `recarregar` reabre a página do jogador
 * quando o histórico aparece.
 */
export function criarCadastro(tag: string, recarregar: () => void): HTMLElement {
  const raiz = document.createElement("div");
  raiz.className = "cadastro";
  raiz.append(criarEsqueleto(t("estado.carregando")));
  const mostrar = (...filhos: HTMLElement[]) => raiz.replaceChildren(...filhos);

  const convite = () => {
    const botao = criarBotao({ rotulo: t("cadastro.convite.botao"), aoClicar: () => void pedir(botao) });
    mostrar(criarAviso({ tipo: "info", titulo: t("cadastro.convite.titulo"), texto: t("cadastro.convite.texto"), acao: botao }));
  };

  const falha = (r: Exclude<ResultadoPedido, "recebido">) => {
    const base = r === "erro" ? "estado.erro" : r === "limite" ? "cadastro.limite" : "cadastro.lotado";
    mostrar(
      criarAviso({
        tipo: "erro",
        titulo: t(`${base}.titulo` as "estado.erro.titulo"),
        texto: t(`${base}.texto` as "estado.erro.texto"),
        acao: criarBotao({ rotulo: t("estado.tentar"), variante: "secundario", aoClicar: convite }),
      }),
    );
  };

  const esperar = (titulo: "cadastro.recebido.titulo" | "cadastro.fila.titulo", texto: "cadastro.recebido.texto" | "cadastro.fila.texto") => {
    mostrar(criarAviso({ tipo: "info", titulo: t(titulo), texto: t(texto) }));
    const relogio = setInterval(async () => {
      if (!raiz.isConnected) return clearInterval(relogio);
      if (await temArquivo(tag)) {
        clearInterval(relogio);
        marcarPedido(tag, false);
        recarregar();
      }
    }, CONFERE_A_CADA_MS);
  };

  const pedir = async (botao: HTMLButtonElement) => {
    if (botao.dataset.carregando === "true") return;
    definirCarregando(botao, true, t("cadastro.convite.botao")); // mesmo rótulo: o botão não muda de largura
    let resultado: ResultadoPedido = "erro";
    try {
      resultado = await enviarPedido(tag, await obterToken());
    } catch {
      resultado = "erro";
    }
    if (resultado === "recebido") {
      marcarPedido(tag, true);
      esperar("cadastro.recebido.titulo", "cadastro.recebido.texto");
    } else {
      falha(resultado);
    }
  };

  void (async () => {
    const status = await lerStatus(tag);
    if (status === "nao_encontrado" || status === "invalida") {
      marcarPedido(tag, false);
      mostrar(criarAviso({ tipo: "erro", titulo: t("cadastro.naoachou.titulo"), texto: t("cadastro.naoachou.texto") }));
    } else if (status === "indisponivel") {
      marcarPedido(tag, false);
      const botao = criarBotao({ rotulo: t("estado.tentar"), variante: "secundario", aoClicar: convite });
      mostrar(criarAviso({ tipo: "erro", titulo: t("cadastro.indisp.titulo"), texto: t("cadastro.indisp.texto"), acao: botao }));
    } else if (status === "ativo" || pedidoFeito(tag)) {
      esperar("cadastro.fila.titulo", "cadastro.fila.texto");
    } else {
      convite();
    }
  })();
  return raiz;
}
