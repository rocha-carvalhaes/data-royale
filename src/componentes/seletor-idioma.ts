import { IDIOMAS, t, type Idioma } from "../i18n/index.ts";

/** Bandeira de cada idioma (arquivos em public/bandeiras/). O inglês usa a dos EUA e o espanhol, a da Espanha. */
const BANDEIRA: Record<Idioma, string> = { "pt-BR": "br", en: "us", es: "es" };

const bandeira = (id: Idioma): HTMLImageElement => {
  const img = document.createElement("img");
  img.className = "seletor-idioma__bandeira";
  img.src = `${import.meta.env.BASE_URL}bandeiras/${BANDEIRA[id]}.svg`;
  img.alt = "";
  img.width = 24;
  img.height = 16;
  return img;
};

const nomeDe = (id: Idioma): string => t(`idioma.nome.${id}`);

/**
 * Seletor de idioma: pílula só com a bandeira do idioma atual, que abre uma lista com as três línguas
 * (bandeira e nome por extenso). Enter e Espaço abrem, as setas percorrem, Esc fecha. O nome da língua
 * vem sempre na própria língua, e o botão leva o nome por extenso para o leitor de tela.
 */
export function criarSeletorIdioma(opcoes: { atual: Idioma; aoEscolher: (id: Idioma) => void }): HTMLElement {
  const quadro = document.createElement("div");
  quadro.className = "seletor-idioma";

  const botao = document.createElement("button");
  botao.type = "button";
  botao.className = "seletor-idioma__botao";
  botao.setAttribute("aria-haspopup", "listbox");
  botao.setAttribute("aria-expanded", "false");
  botao.setAttribute("aria-label", t("idioma.atual", { nome: nomeDe(opcoes.atual) }));
  const seta = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  seta.setAttribute("class", "seletor-idioma__seta");
  seta.setAttribute("viewBox", "0 0 10 10");
  seta.setAttribute("aria-hidden", "true");
  const tracado = document.createElementNS("http://www.w3.org/2000/svg", "path");
  tracado.setAttribute("d", "M2 3.5 5 6.5 8 3.5");
  seta.append(tracado);
  botao.append(bandeira(opcoes.atual), seta);

  const lista = document.createElement("ul");
  lista.className = "seletor-idioma__lista";
  lista.setAttribute("role", "listbox");
  lista.setAttribute("aria-label", t("idioma.rotulo"));
  lista.hidden = true;

  const itens = IDIOMAS.map((id) => {
    const item = document.createElement("li");
    item.setAttribute("role", "presentation");
    const opcao = document.createElement("button");
    opcao.type = "button";
    opcao.className = "seletor-idioma__opcao";
    opcao.setAttribute("role", "option");
    opcao.setAttribute("aria-selected", String(id === opcoes.atual));
    const nome = document.createElement("span");
    nome.textContent = nomeDe(id);
    const marca = document.createElement("span");
    marca.className = "seletor-idioma__marca";
    marca.setAttribute("aria-hidden", "true");
    marca.textContent = id === opcoes.atual ? "✓" : "";
    opcao.append(bandeira(id), nome, marca);
    opcao.addEventListener("click", () => {
      fechar();
      botao.focus();
      if (id !== opcoes.atual) opcoes.aoEscolher(id);
    });
    item.append(opcao);
    lista.append(item);
    return opcao;
  });

  const fechar = () => {
    lista.hidden = true;
    botao.setAttribute("aria-expanded", "false");
  };
  const abrir = () => {
    lista.hidden = false;
    botao.setAttribute("aria-expanded", "true");
    (itens.find((o) => o.getAttribute("aria-selected") === "true") ?? itens[0]).focus();
  };
  botao.addEventListener("click", () => (lista.hidden ? abrir() : fechar()));
  quadro.addEventListener("keydown", (e) => {
    const i = itens.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === "Escape" && !lista.hidden) {
      e.stopPropagation();
      fechar();
      botao.focus();
    } else if (!lista.hidden && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      e.preventDefault();
      itens[(i + (e.key === "ArrowDown" ? 1 : -1) + itens.length) % itens.length].focus();
    }
  });
  quadro.addEventListener("focusout", (e) => {
    if (!quadro.contains(e.relatedTarget as Node | null)) fechar();
  });
  const controle = new AbortController();
  document.addEventListener(
    "pointerdown",
    (e) => {
      if (!quadro.isConnected) controle.abort();
      else if (!quadro.contains(e.target as Node)) fechar();
    },
    { signal: controle.signal },
  );

  quadro.append(botao, lista);
  return quadro;
}
