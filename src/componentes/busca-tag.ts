import { t } from "../i18n/index.ts";
import { criarBotao, definirCarregando } from "./botao.ts";
import { validarTag } from "./tag.ts";

export interface BuscaTag {
  elemento: HTMLFormElement;
  /** Liga ou desliga o estado "consultando" do botão. */
  definirCarregando(carregando: boolean): void;
}

let proximoId = 0;

/**
 * Campo de tag com um único botão "Consultar". Entrega a tag normalizada, sem '#'.
 * Na variante `barra` (barra de navegação) o rótulo fica só para o leitor de tela e o erro aparece abaixo do campo.
 */
export function criarBuscaTag(aoConsultar: (tag: string) => void, opcoes: { barra?: boolean } = {}): BuscaTag {
  const id = `campo-tag-${proximoId++}`;
  const form = document.createElement("form");
  form.className = opcoes.barra ? "busca-tag busca-tag--barra" : "busca-tag";
  form.noValidate = true;

  const campo = document.createElement("div");
  campo.className = "busca-tag__campo";

  const rotulo = document.createElement("label");
  rotulo.className = "busca-tag__rotulo";
  rotulo.htmlFor = id;
  rotulo.textContent = t("busca.rotulo");

  const entrada = document.createElement("input");
  entrada.id = id;
  entrada.className = "busca-tag__entrada";
  entrada.type = "text";
  entrada.autocomplete = "off";
  entrada.autocapitalize = "characters";
  entrada.spellcheck = false;
  entrada.placeholder = t("busca.exemplo");

  const erro = document.createElement("p");
  erro.className = "busca-tag__erro";
  erro.id = `erro-${id}`;
  erro.setAttribute("role", "alert");
  erro.hidden = true;

  const botao = criarBotao({ rotulo: t("busca.consultar"), tipo: "submit" });
  campo.append(entrada, botao);
  form.append(rotulo, campo, erro);

  form.addEventListener("submit", (evento) => {
    evento.preventDefault();
    if (botao.dataset.carregando === "true") return;
    const resultado = validarTag(entrada.value);
    if (!resultado.ok) {
      erro.textContent = `▼ ${t(resultado.motivo === "vazia" ? "busca.erro.vazia" : "busca.erro.invalida")}`;
      erro.hidden = false;
      entrada.setAttribute("aria-invalid", "true");
      entrada.setAttribute("aria-describedby", erro.id);
      return;
    }
    erro.hidden = true;
    entrada.removeAttribute("aria-invalid");
    entrada.removeAttribute("aria-describedby");
    aoConsultar(resultado.tag);
  });

  return {
    elemento: form,
    definirCarregando(carregando) {
      definirCarregando(botao, carregando, t(carregando ? "busca.consultando" : "busca.consultar"));
    },
  };
}
