import "./fonts.css";
import "./tokens.css";
import "./style.css";
import "./componentes/componentes.css";
import { validarTag } from "./componentes/tag.ts";
import { montarBarra } from "./componentes/barra.ts";
import { montarLinksDoRodape } from "./componentes/rodape.ts";
import { enderecoDaFaq, enderecoDoJogador, enderecoInicial, iniciarPagina, trocarIdioma } from "./paginas/layout.ts";
import { criarListaViva } from "./paginas/tags.ts";

iniciarPagina();
const parametros = new URLSearchParams(location.search);
const pedida = validarTag(parametros.get("jogador") ?? "");
montarBarra(document.getElementById("nav") as HTMLElement, {
  inicio: enderecoInicial(),
  comBusca: pedida.ok && !parametros.has("smoke") && !parametros.has("catalogo"),
  aoConsultar: (tag) => location.assign(enderecoDoJogador(tag)),
  sugestoes: () => criarListaViva({ compacta: true }),
  aoTrocarIdioma: trocarIdioma,
});

const rodape = document.getElementById("aviso");
if (rodape) montarLinksDoRodape(rodape, enderecoDaFaq());

if (parametros.has("smoke")) {
  // Verificação da stack: carrega o DuckDB-WASM e o Plot e marca o resultado no <html>.
  import("./smoke").then((m) => m.rodarSmoke());
} else if (parametros.has("faq")) {
  import("./paginas/faq.ts").then((m) => m.montarFaq());
} else if (parametros.has("catalogo")) {
  // Catálogo de componentes, só para conferência visual.
  import("./catalogo.ts").then((m) => m.montarCatalogo(document.getElementById("app") as HTMLElement));
} else {
  if (pedida.ok) {
    import("./paginas/jogador.ts").then((m) => m.montarJogador(pedida.tag, parametros.get("aba") ?? undefined));
  } else {
    import("./paginas/inicio.ts").then((m) => m.montarInicio());
  }
}
