# Catálogo de componentes (rascunho)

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
| Tamanho da amostra | Chip `n = …` | Sempre à vista nas análises. |
| Confirmação e decisão | **Modal único** | Ver "Modal: sempre igual" abaixo. |
| Mensagem | Aviso (informação, sucesso, erro) | Cor, forma e texto; sucesso e erro não dependem só da cor. |
| Ajuda | Dica | Abre por toque e foco, não só por hover. |
| Estados | Carregando (esqueleto), vazio, erro | Vazio mostra `n = 0`. |
| Botão carregando | Rodinha girando antes do rótulo | Animação de 0,8 s por volta; com `prefers-reduced-motion` vira 2,4 s. O botão fica sem clique e com `aria-busy`. (Decisão do usuário, 2026-12-01.) |

## Modal: sempre igual (decisão do usuário, 2026-12-01)

Existe **um único componente de modal**. Toda confirmação, aviso de decisão ou formulário curto usa ele, e nenhuma tela monta o próprio modal. O que muda é só o conteúdo (título, texto e rótulos dos botões).

- **Posição:** centrado na tela, na horizontal e na vertical, sobre uma sobreposição preta a 45 %.
- **Tamanho:** 300 px de largura (nunca passa da largura da tela menos a margem), borda de 16 px de raio, 20 px de espaçamento interno.
- **Conteúdo centralizado:** título (Titan One), texto e botões ficam **todos centralizados**. Falha de alinhamento de botões foi um problema do último evento do usuário, por isso a regra é explícita.
- **Botões:** na mesma linha, centralizados, **com a mesma largura** (mínimo de 120 px), o primário primeiro. Se não couberem a 360 px em algum idioma, empilham, ainda centralizados, com o primário em cima.
- **Comportamento:** Esc e o botão secundário fecham; o foco fica preso dentro e volta ao elemento de origem ao fechar; um único primário.

A verificação automática da #16 deve reprovar qualquer modal fora desse componente e qualquer variação de posição, largura ou alinhamento.

## Regras comuns

- Alvo de toque mínimo de **44 px**. Foco visível: contorno de 3 px, deslocado 2 px.
- Campo inválido: borda e texto de ajuda na cor `derrotaTexto`, com o símbolo ▼ e o motivo escrito.
- Botão desativado: 45 % de opacidade e `aria-disabled`; o texto continua legível porque o rótulo não carrega a informação sozinho.
- Nenhum texto fora dos arquivos de tradução; cada componente passa pelo `revisor-traducao`.
- Escala de espaçamento (a oficializar nos tokens): 4, 8, 12, 16, 24, 32 px. Raios: 8 px (controles), 12 px (cartões), 16 px (modal), 999 px (chips).

## Pendente

- Tokens de espaçamento, raio e tipografia em `design/` (hoje só as cores estão em `cores.json`) e variáveis CSS geradas a partir deles.
- Verificação automática (o coração da #16): lint que reprova cor, fonte, tamanho ou espaçamento fora dos tokens e elemento estilizado fora do catálogo.
- Contraste do botão de remoção e do aviso nos dois temas entra no `verificar_contraste.py` quando os tokens forem para o código.
- Logotipo, ícones e imagens de cartas (itens seguintes da #6).
