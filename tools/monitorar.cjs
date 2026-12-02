// Monitor sintético (issue #54): confere a página PUBLICADA para um jogador de teste, de ponta a ponta.
// Uso: node tools/monitorar.cjs --site <url do site> --dados <url do bucket> --tag <TAG sem #> [--max-horas 26]
// Confere: o JSON público existe e `collected_at` está dentro da meta; a página abre o jogador, mostra as abas,
// sem erro no console, sem rolagem lateral e sem o aviso de erro ou de "formato mudou". Não guarda nada.
// Saída 0 = tudo certo; 1 = falhou (os motivos vão para a saída, um por linha). Precisa do Playwright.
const { chromium } = require("playwright");

const args = process.argv.slice(2);
const pegar = (nome, padrao) => (args.includes(nome) ? args[args.indexOf(nome) + 1] : padrao);
const site = pegar("--site", "").replace(/\/?$/, "/");
const dados = pegar("--dados", "").replace(/\/$/, "");
const tag = pegar("--tag", "").replace(/^#/, "");
const maxHoras = Number(pegar("--max-horas", "26"));
if (!site || !dados || !tag) {
  console.error("uso: node tools/monitorar.cjs --site <url> --dados <url> --tag <TAG> [--max-horas 26]");
  process.exit(2);
}

const falhas = [];

async function conferirArquivos() {
  for (const ext of ["csv", "json"]) {
    const r = await fetch(`${dados}/jogador/${encodeURIComponent(tag)}.${ext}`, { headers: { Origin: new URL(site).origin } });
    if (!r.ok) {
      falhas.push(`${ext}: HTTP ${r.status}`);
      continue;
    }
    if (ext === "csv" && r.headers.get("access-control-allow-origin") !== new URL(site).origin && r.headers.get("access-control-allow-origin") !== "*")
      falhas.push("csv: CORS não libera a origem do site");
    if (ext === "json") {
      const j = await r.json();
      const quando = new Date(j.collected_at);
      // Arquivo anterior à coleta adaptativa não tem o campo: avisa, mas só falha com o campo presente e velho.
      if (j.collected_at === undefined) console.log("aviso: o JSON ainda não tem collected_at; atualidade não conferida");
      else if (Number.isNaN(quando.getTime())) falhas.push("json: collected_at inválido");
      else {
        const horas = (Date.now() - quando.getTime()) / 3600000;
        console.log(`collected_at ${j.collected_at} (há ${horas.toFixed(1)} h; meta ${maxHoras} h)`);
        if (horas > maxHoras) falhas.push(`dados velhos: coletados há ${horas.toFixed(1)} h (meta ${maxHoras} h)`);
      }
    }
  }
}

async function conferirPagina() {
  const navegador = await chromium.launch();
  try {
    const pagina = await navegador.newPage({ viewport: { width: 360, height: 800 } });
    const erros = [];
    pagina.on("pageerror", (e) => erros.push(`erro de página: ${e}`));
    pagina.on("console", (m) => m.type() === "error" && erros.push(`console: ${m.text()}`));
    await pagina.goto(`${site}?jogador=${encodeURIComponent(tag)}&lang=en&aba=resumo`, { waitUntil: "networkidle" });
    try {
      await pagina.waitForSelector('[role="tab"]', { timeout: 60000 });
    } catch {
      falhas.push("a página não mostrou as abas do jogador (dados não carregaram?)");
    }
    if (await pagina.$('.aviso--erro')) falhas.push("a página mostrou um aviso de erro");
    const lateral = await pagina.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    if (lateral) falhas.push("rolagem lateral no celular");
    erros.forEach((e) => falhas.push(e));
  } finally {
    await navegador.close();
  }
}

(async () => {
  try {
    await conferirArquivos();
    await conferirPagina();
  } catch (e) {
    falhas.push(`exceção: ${e.message}`);
  }
  if (falhas.length) {
    console.log("FALHOU:\n" + falhas.map((f) => `- ${f}`).join("\n"));
    process.exit(1);
  }
  console.log("OK: arquivos e página conferidos");
})();
