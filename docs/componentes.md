# Catálogo de componentes (aprovado pelo usuário em 2026-12-01)

Primeira versão do catálogo que alimenta a consistência visual (issue #16). O protótipo é a mesa 14 do artefato de design (claro e escuro). **Nenhuma tela de feature usa estilo próprio:** só estes componentes, com estes papéis. Papel novo = issue nova, nunca improviso.

## Hierarquia de papéis

| Papel | Componente | Regra |
|---|---|---|
| Título de tela e de gráfico | Titan One | Nunca em número. |
| Texto corrido, rótulo, botão | Inter | |
| Número, tag, `n`, eixo de gráfico | JetBrains Mono | Algarismos tabulares. |
| Ação principal | Botão primário (`acao` / `sobreAcao`) | **Um por tela ou modal.** |
| Ação secundária | Botão secundário (contorno `acao`) | |
| Ação discreta | Botão terciário (texto sublinhado) | |
| Pedir remoção | Botão de remoção (contorno na cor do `texto`, fundo transparente) | Preto no claro e branco no escuro; **nunca vermelho** (decisão do usuário, 2026-12-01: o vermelho é negativo demais). Só para "Pedir remoção". |
| Busca | Campo de tag + botão "Consultar" | Fluxo na decisão 003 de `docs/decisoes.md`. |
| Navegação interna | Aba | Ativa: negrito e linha de 3 px. |
| Resultado da batalha | Selo ▲ ▼ ■ | Cor, forma e texto juntos. |
| Resposta | Parágrafo em corpo em destaque (`criarResposta`) | A frase que responde à pergunta do título do cartão. Uma por cartão. |
| Tamanho da amostra | Chip ou subtítulo por extenso ("53 batalhas analisadas") | Sempre à vista nas análises; nunca `n = …`. |
| Confirmação e decisão | Modal | Um primário, Esc e Cancelar fecham, foco preso dentro. |
| Mensagem | Aviso (informação, sucesso, erro) | Cor, forma e texto; sucesso e erro não dependem só da cor. |
| Ajuda e quantidades de um item | Dica (`dica.ts`) | Acompanha o cursor; no toque fica acima do dedo; no teclado, junto do item. Esc e toque fora fecham. |
| Alternar entre duas formas de ver | Pílula (`alternador.ts`) | **Única forma de toggle.** Pequena à vista (área de toque de 44 px), um botão só, rótulos curtos, dica com a ação. |
| Barra de navegação | `barra.ts` (HTML em `index.html`) | Barra preta com a logo (leva ao início), a busca de tag (só na página do jogador) e o seletor de idioma. No celular a lupa abre o campo no lugar da logo e do idioma (Esc ou ✕ fecham, o foco volta à lupa); no computador o campo fica aberto. Erro de tag aparece abaixo do campo. |
| Fixar (favoritar) um item | Estrela (`botao-estrela.ts`) | Botão de estrela com `aria-pressed` (nome fixo, estado em `aria-pressed`); 44 px. **Não é a pílula `%`/`123`**: ela é a única forma de alternar entre duas maneiras de ver um dado; a estrela é uma ação sobre um item (fixar ou desafixar). Fica ao lado do título da página do jogador e em cada item da lista de tags. |
| Tags consultadas e fixadas | Lista de tags (`lista-tags.ts`, `paginas/tags.ts`) | Seções "Fixadas" e "Recentes"; cada item abre o jogador e tem estrela e ✕. Guardada só neste aparelho (`localStorage`: 10 recentes, fixadas sem limite; `dados/recentes.ts`, testado). Aparece na tela inicial (com "Limpar recentes", que mantém as fixadas) e sob o campo da barra enquanto ele tem o foco. |
| Detalhe de uma linha de tabela | Tabela com detalhe (`tabela.ts`) + confronto (`detalhe-batalha.ts`) | A linha abre uma dica presa à janela: ao repousar o mouse, ao tocar e pelo teclado (Tab entra, setas, Home e End percorrem). Conteúdo da batalha: o jogador à esquerda e o adversário à direita, **8 linhas de cartas** (empilhadas, alinhadas à esquerda e à direita) e, abaixo, o elixir vazado de cada um. |
| Botão só com ícone | `botao-icone.ts` | Lupa e fechar da barra; 44 px; o nome por extenso é obrigatório (`aria-label`). |
| Escolher o idioma | Seletor de idioma (`seletor-idioma.ts`) | Pílula **só com a bandeira** (fundo `--cor-nav-pilula`, quase da cor da barra) que abre uma lista com as três línguas, na própria língua. Teclado: Enter abre, setas percorrem, Esc fecha. Troca por `?lang=`, lembra a escolha no aparelho (`localStorage`) e recarrega a página. Bandeiras em `public/bandeiras/` (EUA para o inglês, Espanha para o espanhol). |
| Seções de uma aba longa | Seções (`secao.ts`) | Título de cada seção **preso no topo** (token de seção, fundo azul) enquanto as análises dela passam e, logo abaixo, o título do cartão na tela. Seção sem dados não aparece. |
| Dica, realce e foco de um gráfico | `alvos.ts` | Uma área de toque por item (mouse, toque, teclado); o item apontado **só muda de tamanho** (barra alarga, barra deitada engrossa, célula cresce). Todo gráfico novo usa `ligarAlvos`. |
| Resultado das batalhas por grupo | `grafico-resultados.ts` | Barras 100 % empilhadas (vitória, empate, derrota), pílula `%` / `123`, linha tracejada da taxa geral. Serve a faixas de elixir, quem vazou mais e períodos do dia. |
| Taxa por carta | `grafico-cartas.ts` | Barras deitadas, lista curta com "Ver todas" (botão secundário). |
| Placares | `grafico-placares.ts` | Matriz de células com pílula `%` / `123`. |
| Realce de item em gráfico | Mudança de tamanho (`.grafico__item--ativo`, marcador) | Só o item muda de tamanho; sem brilho nem sombra. |
| Estados | Carregando (esqueleto), vazio, erro | Vazio mostra `n = 0`. |
| Botão carregando | Rodinha girando antes do rótulo | Animação de 0,8 s por volta; com `prefers-reduced-motion` vira 2,4 s. O botão fica sem clique e com `aria-busy`. (Decisão do usuário, 2026-12-01.) |

## Regras comuns

- Alvo de toque mínimo de **44 px**. Foco visível: contorno de 3 px, deslocado 2 px.
- Campo inválido: borda e texto de ajuda na cor `derrotaTexto`, com o símbolo ▼ e o motivo escrito.
- Botão desativado: 45 % de opacidade e `aria-disabled`; o texto continua legível porque o rótulo não carrega a informação sozinho.
- Nenhum texto fora dos arquivos de tradução; cada componente passa pelo `revisor-traducao`.
- Escala de espaçamento (a oficializar nos tokens): 4, 8, 12, 16, 24, 32 px. Raios: 8 px (controles), 12 px (cartões), 16 px (modal), 999 px (chips).

## Tokens (2026-12-01)

Todo valor de estilo vem de um token. Fontes de verdade: `design/cores.json` (cores, por tema) e `design/tokens.json` (espaçamento, raio, interação, fontes e a escala de texto por papel). `python3 tools/gerar_tokens.py` gera `src/tokens.css` (variáveis `--cor-*`, `--espaco-*`, `--raio-*`, `--fonte-*`, `--texto-<papel>-*`); `--check` falha se o CSS gerado estiver desatualizado. O tema segue o aparelho e `data-tema="claro|escuro"` no `<html>` força um deles.

| Grupo | Tokens |
|---|---|
| Espaçamento | `--espaco-1..6` = 4, 8, 12, 16, 24, 32 px |
| Raio | `--raio-grafico` 2, `--raio-controle` 8, `--raio-cartao` 12, `--raio-modal` 16, `--raio-pilula` 999 px |
| Interação | `--alvo-toque` 44, `--foco-espessura` 3, `--foco-deslocamento` 2, `--separacao` 2 px, `--sobreposicao-modal` 0,45 |
| Texto | 13 papéis: marca, título de tela, de seção e de gráfico, corpo, corpo em destaque, rótulo, nota, botão, número de KPI, número, número pequeno e eixo |

Os valores de tamanho e peso saem dos protótipos aprovados. Mudar um token é decisão de design e passa por issue.

## Verificação automática (2026-12-01)

**Texto sobre cor misturada** (células com transparência): `verificar_contraste.py` compara pares de tokens e não vê a mistura. A matriz de placares usa poucos degraus de cor (`NIVEIS_DE_COR`) e escolhe o texto pelo contraste calculado (`src/componentes/contraste.ts`); `contraste.test.ts` confere todos os degraus, resultados e os dois temas (mínimo 4,5:1, lendo `src/tokens.css`). Gráfico novo com texto sobre cor translúcida usa a mesma função e entra nesse teste.

`npm run verificar` roda, em ordem: `gerar_tokens.py --check`, `verificar_contraste.py`, `verificar_estilo.py` e os testes (`tools/test_verificar_estilo.py`). A CI (`.github/workflows/verificar.yml`) roda isso e o build em todo pull request e em todo push na `main`.

`verificar_estilo.py` lê `src/**/*.css`, `src/**/*.ts` e `index.html` (menos o `tokens.css` gerado) e reprova: cor escrita à mão, `font-family`, `font-size`, `font-weight` e `line-height` sem token, `padding`, `margin` e `gap` com medida fixa, `border-radius` com medida fixa, `box-shadow`, `text-shadow` e contorno de texto (política do Supercell), `var(--x)` que não existe, estilo inline e `<button>`, `<dialog>`, `<input>`, `<select>` e `<textarea>` fora de `src/componentes/`. Exceções só em `design/estilo-excecoes.json`, com motivo, e passam por revisão no PR. Os blocos `@font-face` de `src/fonts.css`, e só desse arquivo, ficam fora das regras de tipografia.

**Fontes:** Titan One, Inter e JetBrains Mono ficam em `public/fonts/` (WOFF2, subconjunto latino, licença SIL OFL), declaradas em `src/fonts.css`. A página não pede nada a servidores externos.

**Limites, para não prometer o que não está feito:** a verificação cobre estilo (CSS, TS e HTML) e o uso de elementos de formulário. Ela **não** garante que cada tela use o componente certo do catálogo, porque o catálogo ainda não existe em código (`src/componentes/` está vazio); isso entra com o primeiro componente. Também não vê estilo que um gráfico (Plot) monta sozinho, nem o resultado visual no navegador. As regras de `width`, `height` e posição não são checadas.

## Em código (2026-12-01)

- `src/componentes/botao.ts`: botão com as variantes primário, secundário, terciário e remoção, e o estado carregando (rodinha, `aria-busy`).
- `src/componentes/busca-tag.ts`: campo de tag com o botão único "Consultar". Valida só o formato no navegador (`tag.ts`: sem `#`, maiúsculas, O vira zero, caracteres `0289PYLQGRJCUV`, 3 a 15 caracteres; o tamanho é uma margem larga a apertar com tags reais). Erro com ▼ e texto, `aria-invalid` e `role="alert"`.
- `src/i18n/`: textos em pt-BR, inglês e espanhol; o TypeScript reprova se faltar uma chave em algum idioma. Idioma pelo `?lang=` ou pelo aparelho.
- `?catalogo=1` mostra os componentes para conferência visual (ferramenta de desenvolvimento, como o `?smoke=1`).
- `npm test` roda os testes da tag (4) com o executor do próprio Node; faz parte do `npm run verificar`.

## Pendente

- Texto da licença (SIL OFL 1.1) de cada fonte em `public/fonts/` (hoje só `LICENCAS.md` com a origem).
- Em código (2026-12-01): botão (cinco variantes e estado carregando), campo de tag com "Consultar", abas, cartão, indicador, selo, chip, aviso, esqueleto, tabela e gráfico de troféus. A dica e o alternador entraram com os gráficos interativos. Falta o modal, que entra com a primeira tela que precisar.
- Texto do modal "tag fora da base" e fluxo de cadastro (#12), que dependem do endpoint de fila (`clash-royale-ingestion#18`).
- Configurar na interface do GitHub que a verificação é obrigatória antes de mesclar (proteção da `main`, feito pelo usuário).
- Contraste do botão de remoção e do aviso nos dois temas entra no `verificar_contraste.py` quando os tokens forem para o código.
- Logotipo, ícones e imagens de cartas (itens seguintes da #6).
