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
| Tamanho da amostra | Chip `n = …` | Sempre à vista nas análises. |
| Confirmação e decisão | Modal | Um primário, Esc e Cancelar fecham, foco preso dentro. |
| Mensagem | Aviso (informação, sucesso, erro) | Cor, forma e texto; sucesso e erro não dependem só da cor. |
| Ajuda | Dica | Abre por toque e foco, não só por hover. |
| Estados | Carregando (esqueleto), vazio, erro | Vazio mostra `n = 0`. |
| Botão carregando | Rodinha girando antes do rótulo | Animação de 0,8 s por volta; com `prefers-reduced-motion` vira 2,4 s. O botão fica sem clique e com `aria-busy`. (Decisão do usuário, 2026-12-01.) |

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
