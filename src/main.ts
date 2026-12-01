import "./fonts.css";
import "./tokens.css";
import "./style.css";

// Verificação da stack: com ?smoke=1 a página carrega o DuckDB-WASM e o Plot e marca o
// resultado no <html>. Fora disso, nenhum dos dois é baixado.
if (new URLSearchParams(location.search).has("smoke")) {
  import("./smoke").then((m) => m.rodarSmoke());
}
