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
- O botão "Pedir remoção" está em bordô por padrão; pode virar preto com borda se lembrar "derrota" (sem decisão ainda).

## Limites de política (`clash-royale-ingestion#15`)

A identidade evoca o jogo por cor e por títulos gordinhos, o que aproxima o visual. A política do Supercell proíbe materiais parecidos com elementos dos produtos deles, e a permissão é revogável a qualquer momento. Por isso ficam de fora: contorno, relevo e sombra nas letras, dourado, coroa, botões com relevo, a fonte do jogo e qualquer arte, logotipo ou imagem oficial. Não usar as fontes cartunizadas mais comuns em jogos casuais (por exemplo, Lilita One e Luckiest Guy).

## Ainda por decidir (issue #6)
- Estilo dos gráficos, com as novas cores.
- Layout no celular e no computador, e o menu (ver as mesas de layout do protótipo).
- Componentes, botões, modal, dica e estados, e a hierarquia de papéis que alimenta a consistência (#16).
- Logotipo "Data Royale", desenhado sobre a Titan One para ser exclusivo.
- Ícones e se haverá imagens de cartas.
- Variáveis de design no código (tokens).
