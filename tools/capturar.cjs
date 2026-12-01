// Captura uma página em celular (360 px) e computador (1100 px), nos temas claro e escuro, e confere
// o básico: rolagem lateral, erros no console, pedidos que falharam, pedidos a outros domínios,
// alvos de toque menores que 44 px, elementos [hidden] que aparecem (aba que não esconde) e fontes carregadas.
// Uso: node tools/capturar.cjs <url> [--saida DIR] [--espera SELETOR] [--permitir HOST,HOST]
// --permitir: hosts esperados além do da página (por exemplo, o bucket de dados).
// Precisa do Playwright (já instalado no ambiente da sessão; localmente: npx playwright install chromium).
const { chromium } = require("playwright");
const fs = require("fs");
const os = require("os");
const path = require("path");

const args = process.argv.slice(2);
const url = args.find((a) => !a.startsWith("--"));
const pegar = (nome, padrao) => (args.includes(nome) ? args[args.indexOf(nome) + 1] : padrao);
if (!url) {
  console.error("uso: node tools/capturar.cjs <url> [--saida DIR] [--espera SELETOR] [--permitir HOST,HOST]");
  process.exit(2);
}
const saida = pegar("--saida", path.join(os.tmpdir(), "data-royale-capturas"));
const espera = pegar("--espera", null);
const permitidos = new Set(pegar("--permitir", "").split(",").filter(Boolean));
fs.mkdirSync(saida, { recursive: true });

const casos = [
  { nome: "celular-claro", largura: 360, esquema: "light" },
  { nome: "celular-escuro", largura: 360, esquema: "dark" },
  { nome: "computador-claro", largura: 1100, esquema: "light" },
  { nome: "computador-escuro", largura: 1100, esquema: "dark" },
];

// Cores efetivas de tudo que há dentro dos gráficos (SVG), na ordem do documento.
const impressaoDasCores = () =>
  [...document.querySelectorAll("svg text, svg rect, svg line, svg path, svg circle")].map((e) => {
    const c = getComputedStyle(e);
    return `${e.tagName}|${c.fill}|${c.stroke}|${c.fillOpacity}`;
  });

(async () => {
  const navegador = await chromium.launch();
  let problemas = 0;
  const impressoes = {};
  for (const caso of casos) {
    const pagina = await navegador.newPage({ viewport: { width: caso.largura, height: 800 }, colorScheme: caso.esquema });
    const erros = [];
    const externos = new Set();
    const origem = new URL(url).host;
    pagina.on("pageerror", (e) => erros.push(`erro de página: ${e}`));
    pagina.on("console", (m) => m.type() === "error" && erros.push(`console: ${m.text()}`));
    pagina.on("response", (r) => r.status() >= 400 && erros.push(`${r.status()} ${r.url()}`));
    pagina.on("request", (r) => {
      const host = new URL(r.url()).host;
      if (host && host !== origem && !permitidos.has(host) && !r.url().startsWith("data:") && !r.url().startsWith("blob:")) externos.add(host);
    });
    await pagina.goto(url, { waitUntil: "networkidle" });
    if (espera) await pagina.waitForSelector(espera, { timeout: 60000 });
    await pagina.waitForTimeout(800);
    const r = await pagina.evaluate(() => {
      const pequenos = [...document.querySelectorAll("button, a[href], input, select, textarea, [role=tab]")]
        .filter((e) => {
          const b = e.getBoundingClientRect();
          return b.width > 0 && b.height > 0 && b.height < 44 && getComputedStyle(e).display !== "inline";
        })
        .map((e) => `${e.tagName.toLowerCase()}.${e.className} (${Math.round(e.getBoundingClientRect().height)} px)`);
      const ocultosVisiveis = [...document.querySelectorAll("[hidden]")]
        .filter((e) => getComputedStyle(e).display !== "none")
        .map((e) => `${e.tagName.toLowerCase()}#${e.id}.${e.className}`);
      return {
        ocultosVisiveis,
        rolagemLateral: document.documentElement.scrollWidth > innerWidth,
        fontes: [...document.fonts].filter((f) => f.status === "loaded").map((f) => f.family),
        pequenos,
      };
    });
    impressoes[caso.nome] = await pagina.evaluate(impressaoDasCores);
    const arquivo = path.join(saida, `${caso.nome}.png`);
    await pagina.screenshot({ path: arquivo, fullPage: true });
    const falhas = [];
    if (r.rolagemLateral) falhas.push("rolagem lateral na página");
    if (r.ocultosVisiveis.length) falhas.push(`elementos com [hidden] aparecendo: ${r.ocultosVisiveis.slice(0, 5).join("; ")}`);
    if (erros.length) falhas.push(...erros.slice(0, 5));
    if (externos.size) falhas.push(`pedidos a outros domínios: ${[...externos].join(", ")}`);
    if (r.pequenos.length) falhas.push(`alvos de toque abaixo de 44 px: ${r.pequenos.slice(0, 5).join("; ")}`);
    problemas += falhas.length;
    console.log(`${falhas.length ? "ATENÇÃO" : "ok     "} ${caso.nome} (${caso.largura} px, ${caso.esquema}) fontes: ${r.fontes.join(", ") || "nenhuma"} -> ${arquivo}`);
    falhas.forEach((f) => console.log(`         - ${f}`));
    await pagina.close();
  }
  // Troca de tema com a página aberta: os gráficos precisam acabar com as mesmas cores de quem abriu já no tema novo.
  for (const [de, para] of [["escuro", "claro"], ["claro", "escuro"]]) {
    const pagina = await navegador.newPage({ viewport: { width: 360, height: 800 }, colorScheme: de === "claro" ? "light" : "dark" });
    await pagina.goto(url, { waitUntil: "networkidle" });
    if (espera) await pagina.waitForSelector(espera, { timeout: 60000 });
    await pagina.waitForTimeout(800);
    await pagina.emulateMedia({ colorScheme: para === "claro" ? "light" : "dark" });
    await pagina.waitForTimeout(1200);
    const trocada = await pagina.evaluate(impressaoDasCores);
    const nova = impressoes[`celular-${para}`] || [];
    const diferentes = trocada.length !== nova.length ? Math.abs(trocada.length - nova.length) : trocada.filter((c, i) => c !== nova[i]).length;
    problemas += diferentes ? 1 : 0;
    console.log(`${diferentes ? "ATENÇÃO" : "ok     "} troca de tema ${de} -> ${para} com a página aberta`);
    if (diferentes) console.log(`         - ${diferentes} elemento(s) de gráfico ficaram com as cores do tema anterior`);
    await pagina.close();
  }
  await navegador.close();
  console.log(problemas ? `\n${problemas} ponto(s) para olhar (abra as capturas).` : "\nNada a apontar; abra as capturas e confira o visual.");
  process.exit(problemas ? 1 : 0);
})();
