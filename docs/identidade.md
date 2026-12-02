# Identidade visual

Documento vivo da identidade do Data Royale (issue #6). Registra o que já foi decidido; o que falta está no fim. O protótipo visual de onde saíram as escolhas é um artefato privado do usuário (mesas de fontes, cores, layouts e números).

## Tipografia (decidido em 2026-12-01)

| Uso | Fonte | Regras |
|---|---|---|
| Títulos e marca | **Titan One** | Peso único. Só em títulos e no nome "Data Royale". **Nunca em números.** |
| Texto corrido, botões e rótulos | **Inter** | Padrão adotado, sem objeção do usuário. Palavras em destaque em Inter 800 ou 900. |
| **Todos os números** | **JetBrains Mono** | Indicadores, placar, tabelas, eixos de gráfico, datas e tags de jogador. Pesos 500 a 700. Algarismos de largura fixa (tabulares). |

- As fontes são de licença aberta e **hospedadas no próprio site**, nunca carregadas do Google em produção (privacidade e dependência externa).
- A Titan One é cartunizada demais para dado: por isso os números usam uma fonte séria (decisão do usuário).
- Sem contorno, relevo ou sombra nas letras.

## Cores (aprovadas pelo usuário em 2026-12-01)

A **fonte única dos valores é `design/cores.json`**. Os contrastes foram validados em 2026-12-01 com `tools/verificar_contraste.py` (WCAG 2.1 AA, mais simulação de daltonismo): **0 falhas e 0 avisos**. Para revalidar depois de qualquer mudança: `python3 tools/verificar_contraste.py` (sai com erro se algum par obrigatório falhar). A simulação de daltonismo é uma aproximação e não substitui testar com pessoas.

| Papel | Claro | Escuro | Observação |
|---|---|---|---|
| Barra de navegação | `#0A0A0B` | `#000000` | Preto neutro nos dois temas. |
| Fundo azul | `#1668E8` | `#08153A` | Sempre que a tela precisar de um fundo. Sobre ele, só título grande; texto corrido vai em cartão. |
| Superfície (cartão) | `#FFFFFF` | `#10204A` | |
| Texto | `#0E1628` | `#EEF4FF` | |
| Texto secundário | `#4B5870` | `#A9BCE4` | |
| Linha | `#D8E2F5` | `#22397A` | |
| **Você** | `#1668E8` | `#4DA3FF` | O azul da casa. |
| **Vitória** | `#3DDC6B` (selo), `#187A38` (texto) | `#4BE37A` | Verde vibrante e claro. |
| Vitória em gráfico | `#1DA544` | `#4BE37A` | No tema claro, o verde do selo tem só 1,80:1 contra o branco; para barras e pontos, a versão mais escura chega a 3,22:1. |
| **Derrota** | `#8C1D3F` | `#A3234A` (selo), `#FF7A9C` (texto) | Bordô. |
| Derrota em gráfico | `#8C1D3F` | `#CF3060` | No tema escuro, o bordô do selo tem só 2,18:1 contra a superfície; para barras e pontos, a versão mais clara chega a 3,20:1. |
| Empate | `#6B7280` | `#AEB7C9` | Cinza. |
| Adversário | `#667085` | `#C6CEDD` | Cinza neutro, **por padrão** (o bordô já é a derrota). Sem confirmação explícita do usuário. |
| Destaque de ação | `#1668E8` | `#4DA3FF` | Botões primários e links. |

Regras de uso:
- **Elementos de cores diferentes que se tocam num gráfico** (por exemplo, vitória e derrota em barras empilhadas) são **separados por 2 px da cor da superfície**: entre si eles têm 2,76:1 no tema claro e 2,96:1 no escuro, abaixo dos 3:1.
- No tema claro, "você" e "adversário" têm luminosidade quase igual (1,01:1) e só se distinguem pela cor; por isso sempre levam rótulo.
- Sobre o fundo azul, o selo translúcido do cabeçalho escurece (preto a 20 % no claro) em vez de clarear, que reduziria o contraste do texto a 3,83:1.
- **Azul é o jogador, verde é vitória, bordô é derrota.** Cada cor significa uma coisa só.
- **A cor nunca é a única informação:** vitória, derrota e empate levam também a forma ▲ ▼ ■ e o texto.
- O verde claro e o bordô diferem muito em luminosidade, o que ajuda quem não distingue verde de vermelho. Verde claro só como preenchimento; como texto sobre branco, usar a versão mais escura.
- O botão "Pedir remoção" é **preto com borda** no tema claro e branco com borda no escuro, nunca bordô (decisão do usuário, 2026-12-01: o vermelho é negativo demais para essa ação).

## Gráficos: estilo limpo (decidido em 2026-12-01)

- Eixos leves e discretos, grade horizontal fina (cor "linha") e linha de base em "texto secundário". Rótulos de eixo em JetBrains Mono, 10 px.
- O valor-chave vai rotulado direto no gráfico (o total sobre cada barra empilhada, o pico do histograma, o último valor da linha).
- **O tamanho da amostra fica sempre à vista**, no subtítulo, por extenso ("53 batalhas analisadas"; decisão do usuário, 2026-12-01).
- **Interação** (decisões do usuário, 2026-12-01): o item apontado **só muda de tamanho** (barra: 2 px de cada lado), sem brilho nem sombra; os segmentos têm folga transparente; a dica acompanha o cursor; alternar a escala usa a pílula.
- Cores: azul é "você"; vitória e derrota usam os tokens "em gráfico" de `design/cores.json`. Segmentos que se tocam são separados por 2 px transparentes (recuo, não traço). Barras com cantos de 2 px, sem sombra e sem gradiente.
- **O que mostrar, qual visualização e em que ordem** (inclusive a ordem fixa das categorias em barras empilhadas) são decididos pela skill `storyteller`; o registro por tela está em `docs/historias.md`.
- Título do gráfico em Titan One. Cada gráfico leva texto alternativo e, a definir, uma tabela equivalente.

## Layout: abas (decidido em 2026-12-01)

- A página do jogador usa **abas**: Resumo, Batalhas, Análises e Exportar. O resumo vem primeiro e o detalhe fica sob demanda.
- **Celular:** abas roláveis sob o título, com o conteúdo da aba numa coluna de cartões e alvos de toque de 44 px.
- **Computador:** coluna lateral com os indicadores e, ao lado, a aba ativa numa grade de cartões.
- **Menu: sem menu (confirmado pelo usuário em 2026-12-01).** Cabeçalho com a marca, o campo de tag com **um único botão "Consultar"** e o idioma; links raros no rodapé. Fluxo do botão em `docs/decisoes.md`, decisão 003.
- **Links compartilháveis:** `?jogador=<TAG>` abre a página do jogador e `&aba=resumo|batalhas|exportar` abre direto na aba (a URL acompanha a aba escolhida, sem recarregar); `?lang=pt-BR|en|es` fixa o idioma. O GitHub Pages não tem rotas por caminho, por isso tudo vai em parâmetros.
- Protótipo visual: mesas 12 e 13 (página do jogador no celular, claro e escuro, e no computador).

## Logotipo (decidido em 2026-12-01)

Versão **A, sem contorno**, desenhada sobre a Titan One (mesa 15 do protótipo; fonte em `tools/gerar_logotipo.py`, SVGs em `design/logotipo/`).

- **"Data" sentado entre o R e o l de "Royale"**, apoiado em cima do o, do y e do a, deitado e inclinado para a direita (6° a 13° por letra, com deformação leve de largura, altura e inclinação, como se as letras se ajeitassem).
- **"Royale" espremido** (letras mais próximas, o, y e a mais estreitos) e inclinado para a esquerda (3° a 8° por letra, também com deformação leve).
- **Sem contorno nas letras**, para respeitar a política do Supercell (`clash-royale-ingestion#15`). Uma **folga na cor do fundo** (5 px de traço no cor do fundo, desenhada atrás de cada letra) separa as letras que se encostam; é separação, e não uma linha de contorno. Se isso for lido como contorno, a versão B (sem folga) é o plano de reserva.
- **Cores por fundo:** barra preta: "Data" `#FFFFFF`, "Royale" `#4DA3FF`. Azul da página: "Data" `#FFFFFF`, "Royale" `#08153A`. Azul escuro: "Data" `#FFFFFF`, "Royale" `#4DA3FF`. Branco: "Data" `#0E1628`, "Royale" `#1668E8`.
- **Arquivos:** `design/logotipo/*.svg` (um por fundo) e `public/logotipo.svg` (barra de navegação), gerados por `python3 tools/gerar_logotipo.py` com as letras **como curvas** tiradas da Titan One (`tools/_glifos.py`); não dependem da fonte. O logotipo fica na barra preta da página, com o nome "Data Royale" como texto alternativo. **Recorte (2026-12-01, #42):** o desenho ocupa o recorte `viewBox="14 74 284 126"` (antes `0 0 312 205`, com 39 % de margem vazia em cima), então a logo fica 1,5 vez maior numa barra de 56 px (logo com 44 px de altura). **Barra:** a pílula do seletor de idioma usa os tokens `navPilula` e `navPilulaRealce` (quase da cor da barra, `#1A1A1D` e `#2A2A2F` no claro; `#111114` e `#222227` no escuro), com o contraste do ícone conferido em `cores.json`.
- Contraste das combinações do logotipo: "Data" branco sobre preto e azul-marinho/azul, "Royale" `#4DA3FF` sobre preto e azul escuro, "Royale" `#08153A` sobre o azul da página, e "Data" `#0E1628` com "Royale" `#1668E8` sobre branco; todas são cores que já passam no `verificar_contraste.py` como texto grande (elementos gráficos, mínimo 3:1).

## Ícone (decidido em 2026-12-01)

"D" à esquerda e "R" à direita, lado a lado, com a mesma inclinação do logotipo (D caído para a direita, R caído para a esquerda) e a mesma folga na cor do fundo, sem contorno. **Fundo preto** (`#0A0A0B`, o da barra de navegação), "D" `#FFFFFF`, "R" `#4DA3FF`. Mesa 16 do protótipo; fonte em `tools/gerar_icone.py` e SVG em `design/icone/`. Quadrado com cantos arredondados; em aparelhos que cortam em círculo, as letras ficam dentro da área segura. **Arquivos:** `design/icone/icone.svg` e `icone-512.png`; `public/favicon.svg`, `favicon-32.png` e `apple-touch-icon.png` (180 px, sem cantos arredondados, que o iOS arredonda sozinho), todos gerados por `python3 tools/gerar_icone.py` (letras em curvas). O `index.html` aponta para eles. Ainda sem manifesto de aplicativo (não é um app instalável).

## Imagens de cartas (decidido em 2026-12-01)

**Podem ser usadas as imagens das cartas do fan kit oficial** (`fankit.supercell.com`). O usuário conferiu que o kit inclui as cartas; o agente não conseguiu abrir o site daqui (domínio fora da rede liberada) e **não verificou** o conteúdo nem os termos próprios do kit.

Regras de uso, tiradas da Fan Content Policy (`clash-royale-ingestion#15`):
- **Só as imagens do kit, sem modificar** (sem recolorir, recortar, redesenhar ou compor com outros elementos; mudar só o tamanho de exibição). Nada de arte tirada do aplicativo do jogo, de repositórios de terceiros ou de CDNs do jogo.
- A imagem é para **identificar a carta**; o **nome continua em texto** ao lado (acessibilidade, tradução e busca), com `alt` traduzido.
- Hospedadas no próprio site, com o aviso de "não oficial" já presente no rodapé. Não sugerir patrocínio, e não montar com elas nada que lembre logotipos ou elementos do jogo.
- Quem baixa o kit e confere os termos dele é o usuário; o agente só usa o que estiver no repositório.
- Pendente: baixar as cartas do kit, mapear pelo identificador da carta que a API devolve no `battlelog`, definir o tamanho em `docs/componentes.md` (componente de carta) e tratar carta nova ou sem imagem (cai para o texto).

## Acessibilidade e desempenho (restrições, 2026-12-01)

**Acessibilidade**
- Contraste WCAG 2.1 AA: texto 4,5:1 e gráficos 3:1, validado por `tools/verificar_contraste.py` (também simula daltonismo). A cor nunca é a única informação: selos e avisos levam forma (▲ ▼ ■) e texto.
- Alvos de toque de pelo menos 44 px; foco visível de 3 px em todo controle; teclado completo nas abas (setas, Home, End).
- Animação respeita `prefers-reduced-motion` (a rodinha fica mais lenta).
- Gráficos têm texto alternativo (`aria-label` no SVG) e uma legenda em texto com início, fim, mínimo e máximo; a aba Batalhas traz a tabela.
- Tabelas com legenda e cabeçalhos de coluna; a página não rola na horizontal a 360 px (conferido).
- Idioma da página no `<html lang>`; textos e rótulos de leitor de tela traduzidos.
- **Não verificado ainda:** leitor de tela real, zoom de 200 % e navegação só por teclado de ponta a ponta; ficam para uma passada com pessoa.

**Desempenho**
- A entrada (início) é leve: orçamento de **20 KB de JS e 15 KB de CSS comprimidos**, hoje 4,0 e 2,7 KB, mais as fontes (Titan One e Inter). `python3 tools/verificar_peso.py` roda na CI depois do build e reprova se a entrada passar do orçamento ou carregar o motor, o banco ou o Plot.
- O DuckDB-WASM (36 a 41 MB por motor, cerca de 8 a 9 MB comprimidos) e o Plot (cerca de 127 KB comprimidos) só são baixados na página do jogador; o JetBrains Mono só baixa quando há número na tela.
- Fontes hospedadas no próprio site, com `font-display: swap`.
- Não medido ainda: tempo até conteúdo em celular real e rede lenta.

## Checagem contra as marcas do Supercell (autoverificação do agente, 2026-12-01)

Não é parecer jurídico nem confirmação do Supercell. Checklist contra a Fan Content Policy (`clash-royale-ingestion#15`):
- Sem contorno, relevo ou sombra em letras e botões: reprovado automaticamente por `verificar_estilo.py` (`box-shadow`, `text-shadow`, contorno de texto).
- Sem dourado, coroa, escudo ou arte do jogo; cores próprias (preto, azul, verde, bordô, cinza). Fontes abertas, não a fonte do jogo, e sem as fontes cartunizadas típicas de jogos.
- Aviso de "não oficial" no rodapé, **só em inglês** (texto original, sem tradução, em todos os idiomas; `lang="en"` no rodapé), legível sobre o fundo azul.
- Sem "Clash Royale" nem "Supercell" no nome, no logotipo ou no ícone.
- Imagens do jogo: nenhuma por enquanto; só as do fan kit, sem modificar, quando entrarem.
- **Risco residual, para a decisão do usuário:** o logotipo empilha duas palavras gordas e inclinadas, composição que lembra o jogo, e "Royale" faz parte do nome do jogo (`clash-royale-ingestion#22`). Mitigado pela ausência de contorno, de dourado e pelas cores diferentes, mas não eliminado. A permissão do Supercell é revogável, e a decisão final cabe ao usuário, idealmente com consulta ao Supercell.

## Limites de política (`clash-royale-ingestion#15`)

A identidade evoca o jogo por cor e por títulos gordinhos, o que aproxima o visual. A política do Supercell proíbe materiais parecidos com elementos dos produtos deles, e a permissão é revogável a qualquer momento. Por isso ficam de fora: contorno, relevo e sombra nas letras, dourado, coroa, botões com relevo, a fonte do jogo e qualquer arte, logotipo ou imagem oficial. Não usar as fontes cartunizadas mais comuns em jogos casuais (por exemplo, Lilita One e Luckiest Guy).

## Ainda por decidir
- Ícones dentro da página (lupa, seta etc.): decidir quando forem necessários.
- Componente de carta (imagem do kit com o nome em texto) e baixar as imagens: entram com a primeira tela que mostrar cartas.
- Componentes que faltam em código (modal, dica, tags de aviso mais ricas): entram com a primeira tela que precisar (`docs/componentes.md`).
- Risco residual do logotipo frente à política do Supercell (ver "Checagem contra as marcas").
