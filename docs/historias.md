# Histórias das telas

O que cada tela conta, para quem e por quê. Mantido pela skill `storyteller`. **Público:** o próprio jogador, no celular. **Status:** `no código` já está implementado (ver a CI e o site para saber se está publicado); `proposta` espera decisão do usuário.

## Aba Análises: vazamento de elixir (issue #33, no código)

**Pergunta:** "Vazar elixir me faz ganhar menos?"
**Ideia central:** a taxa de vitórias muda conforme quanto elixir foi vazado na batalha.
**O que o jogador pode fazer:** decidir se vale prestar atenção ao elixir parado nas próximas partidas.

| Elemento anterior | Veredito |
|---|---|
| Indicadores de média, mediana e máximo | Removidos: não respondem à pergunta |
| Barras empilhadas com **contagem** por faixa de 1 elixir | Substituídas: o leitor precisava dividir de cabeça, com faixas de poucas batalhas |
| Texto abaixo do gráfico com médias por resultado | Removido: repetia a tabela |
| Tabela por resultado (batalhas, média, mediana) | Removida: respondia à pergunta ao contrário (elixir dado o resultado) |
| Nota "não prova causa" | Mantida, mais curta |

**Ordem na tela:** pergunta (título) → batalhas analisadas → resposta em uma frase (menos de 4 contra 4 ou mais) → aviso de amostra pequena (menos de 10 batalhas em um dos lados) → legenda → gráfico → ressalva.

**Visual:** barras 100 % empilhadas por faixa de **1 elixir** (0 a 9 e "10+"; decisão do usuário), vitória na base e derrota no topo, taxa de vitórias no topo quando cabe (no celular, só na dica), a quantidade de batalhas na dica e na escala `123`, linha tracejada com a taxa geral.

**Interação (pedido do usuário, issue #34):** dica por barra com total, vitórias, derrotas e empates; pílula `%` / `123` no eixo, entre porcentagem (inicial, responde à pergunta) e número de batalhas (mostra onde há poucas). No gráfico de troféus, a dica mostra data, troféus, resultado e variação da batalha. **Nomes por extenso** em toda a página. **Descartados:** dispersão (resultado tem só três valores) e pontos com intervalo de confiança (mais difícil para o leitor leigo; reconsiderar se as diferenças pequenas começarem a ser lidas como certas).

**Em aberto:** o limite de 4 da frase-resposta é fixo; rever com mais jogadores. Com faixas de 1 elixir, várias barras têm pouquíssimas batalhas, e a porcentagem delas engana (uma batalha vira 100 %).

## Aba Resumo (proposta)

**Pergunta:** "Como estou indo?"

| Elemento | Veredito proposto |
|---|---|
| Vitórias, derrotas, empates e taxa (4 indicadores) | Juntar: a taxa com "25 vitórias, 20 derrotas, 0 empates" como complemento |
| Amostra repetida em cada indicador | **Feito** (issue #34): removida; o título do cartão já diz o número de batalhas |
| Troféus e variação no período | Juntar: troféus atuais com a variação ao lado |
| Gráfico de troféus no tempo | Manter; o título pode dizer a mudança no período |
| Legenda com início, fim, mínimo e máximo | Manter como alternativa em texto; encurtar |

## Aba Batalhas (proposta)

**Pergunta:** "O que aconteceu nas últimas partidas?"
Manter a tabela. Coroas e resultado dizem quase o mesmo, mas o placar acrescenta a folga; manter. Considerar agrupar por dia e, no futuro, detalhe sob demanda com os decks da batalha (componente ainda não existe).

## Aba Exportar (sem mudança)

**Pergunta:** "Como levo meus dados?" Um texto e dois botões; sem redundância.
