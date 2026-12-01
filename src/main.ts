import "./fonts.css";
import "./tokens.css";
import "./style.css";
import "./componentes/componentes.css";
import { definirIdioma, detectarIdioma } from "./i18n/index.ts";

definirIdioma(detectarIdioma(location.search, navigator.languages));

const parametros = new URLSearchParams(location.search);

// Verificação da stack: com ?smoke=1 a página carrega o DuckDB-WASM e o Plot e marca o
// resultado no <html>. Fora disso, nenhum dos dois é baixado.
if (parametros.has("smoke")) {
  import("./smoke").then((m) => m.rodarSmoke());
}

// Catálogo de componentes (?catalogo=1), só para conferência visual.
if (parametros.has("catalogo")) {
  import("./catalogo.ts").then((m) => m.montarCatalogo(document.getElementById("app") as HTMLElement));
}
