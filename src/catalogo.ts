// Catálogo de componentes para conferência visual: abrir a página com ?catalogo=1.
// Ferramenta de desenvolvimento, como o ?smoke=1: não faz parte do produto e seus rótulos
// em inglês técnico ficam fora dos arquivos de tradução.
import { criarBotao, definirCarregando, type VarianteBotao } from "./componentes/botao.ts";
import { criarBotaoIcone } from "./componentes/botao-icone.ts";
import { criarBuscaTag } from "./componentes/busca-tag.ts";
import { criarSeletorIdioma } from "./componentes/seletor-idioma.ts";
import { idiomaAtual } from "./i18n/index.ts";

export function montarCatalogo(raiz: HTMLElement): void {
  raiz.replaceChildren();

  const variantes: VarianteBotao[] = ["primario", "secundario", "terciario", "remocao", "sobre-fundo"];
  const linha = document.createElement("div");
  linha.className = "catalogo__linha";
  for (const v of variantes) linha.append(criarBotao({ rotulo: v, variante: v }));
  const carregando = criarBotao({ rotulo: "carregando" });
  definirCarregando(carregando, true, "carregando");
  linha.append(carregando);
  raiz.append(linha);

  const busca = criarBuscaTag((tag) => {
    busca.definirCarregando(true);
    document.documentElement.dataset.consulta = tag;
  });
  raiz.append(busca.elemento);

  // Botões de ícone e seletor de idioma ficam na barra preta; aqui aparecem sobre ela para conferir.
  const barra = document.createElement("div");
  barra.className = "nav";
  barra.append(
    criarBotaoIcone({ icone: "busca", rotulo: "search" }),
    criarBotaoIcone({ icone: "fechar", rotulo: "close" }),
    criarSeletorIdioma({ atual: idiomaAtual(), aoEscolher: () => {} }),
  );
  raiz.append(barra);
}
