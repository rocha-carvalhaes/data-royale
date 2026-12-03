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

## Aba Análises: seções Elixir, Cartas e Padrões (aprovado pelo usuário em 2026-12-01, no código)

**Organização (decisão do usuário):** uma coluna de cartões dividida em **seções com título preso no topo** enquanto a seção passa (Elixir, Cartas, Padrões) e, logo abaixo dele, o **título do cartão** que está na tela. Descartados: sub-abas (escondem análises que cabem numa rolagem) e o índice de seções no alto (removido pelo usuário em 2026-12-01). A seção sem dados não aparece. Validado com protótipo e dados reais de dois jogadores.

**Voz (decisão do usuário, 2026-12-01):** títulos em **primeira pessoa**, subtítulos em **voz neutra** ("62 % de vitórias com menos de 4 de elixir vazado e 42 % com 4 ou mais"); o jogador é "o jogador". Regra na skill `storyteller`. "Por pouco" no título foi trocado por "apertadas".

**Regras comuns:** barras empilhadas em 100 % com a pílula `%` / `123` (sempre nessa ordem, `%` inicial; a mesma da seção Elixir em todo gráfico que tem escala); subtítulo de **uma ou duas ideias**; tamanho da amostra por extenso uma vez por cartão; aviso de amostra pequena (menos de 10 batalhas em um dos dois grupos comparados); "associação, não causa".

| Seção | Pergunta do jogador | Ideia central | Visual | Descartado |
|---|---|---|---|---|
| Elixir | Vazar elixir me atrapalha? | a taxa muda com o elixir que você vazou (já existia) | barras 100 % por faixa de 1 elixir | ver a seção anterior |
| Elixir | O vazamento de elixir do adversário me ajuda? | a taxa muda com o elixir que o adversário vazou | o mesmo gráfico, para o leitor reconhecer o padrão | dispersão (resultado só tem três valores) |
| Elixir | Quem vazou mais elixir: eu ou o adversário? | a diferença entre os dois vazamentos explica o resultado melhor que cada lado | três barras 100 %: você vazou mais, parecido (diferença de até 1 elixir), adversário vazou mais | mapa de calor seu × dele (células com 1 ou 2 batalhas) |
| Cartas | Quais cartas do adversário mais me atrapalham? | entre as cartas enfrentadas com frequência, algumas aparecem junto de mais derrotas | barras deitadas da que mais atrapalha para a que menos, com a taxa geral como linha tracejada e a coluna de batalhas; rótulo sempre com ▲ (é taxa de vitórias) e cor pela distância da taxa geral (10 pontos): bordô abaixo, cinza perto, verde acima; a posição em relação à linha tracejada repete a informação | cartas **do jogador** (quem usa o mesmo baralho em quase todas as batalhas tem a mesma taxa em todas as cartas: vira "qual baralho rende mais") |
| Padrões | Minhas derrotas são apertadas? | quase todas as batalhas se decidem por uma coroa; o que muda é o lado | matriz de placares: suas coroas nas linhas (0 no topo, até 3), as do adversário nas colunas; vitórias abaixo da diagonal, derrotas acima; contorno forte nas decididas por uma coroa | barras de margem (some o placar exato) |
| Padrões | Qual é o melhor horário para vencer? | a taxa varia ao longo do dia | 4 períodos (madrugada, manhã, tarde, noite) em barras 100 %, no fuso do aparelho | mapa de calor de 24 horas (poucas batalhas por hora) |

**Quais cartas aparecem (pergunta do usuário):** só cartas enfrentadas **8 vezes ou mais**. A lista mostra as **5** primeiras e não cresce com o histórico; "Ver todas" abre o resto, **no máximo 20 barras** (as que mais atrapalham); com mais cartas elegíveis, a nota diz quantas existem. O **limite superior da taxa** (intervalo de 95 %) decide **quais** cartas entram: uma carta passa na frente quando, mesmo no melhor cenário, o jogador vence pouco contra ela. **As barras, porém, vão da menor taxa para a maior** (corrigido em 2026-12-02, a pedido do usuário: ordenar pelo limite superior deixava, por exemplo, 40 % em 10 batalhas depois de 42 % em 12 e parecia desordem). Com poucas batalhas só uma taxa muito baixa sobe; com muitas, uma taxa menos extrema basta. A frase cita até 3 cartas, só as de taxa bem abaixo da média do jogador ("Menores taxas de vitória contra …").

**Frases por situação** (o texto é calculado dos dados de cada jogador; cada variante tem teste em `src/dados/analises.test.ts`):

| Situação | Frase |
|---|---|
| um dos grupos vazio | "Ainda não há batalhas com …" |
| diferença menor que 5 pontos entre os grupos | "Sua taxa de vitórias é parecida: …" |
| um grupo com menos de 10 batalhas | frase normal e aviso de amostra pequena |
| menos de 2 períodos com 10 batalhas ou mais | "Há poucas batalhas por período do dia para comparar." |
| nenhuma carta enfrentada 8 vezes ou mais | "Ainda não há cartas enfrentadas 8 vezes ou mais." |
| nenhuma carta bem abaixo da média | "Nenhuma carta enfrentada 8 vezes ou mais tem taxa bem abaixo da sua média." |
| sem derrotas ou sem vitórias (placares) | frase que só fala do lado que existe |

**Em aberto:** os limites (10 batalhas, 5 pontos, 8 cartas, 10 pontos da média) são ponto de partida; rever com mais jogadores. O "por pouco" dos placares ficaria mais honesto cruzado com a vida das torres no fim (já está no CSV). Imagens das cartas (fan kit) entram depois.

## Aba Resumo (proposta)

**Pergunta:** "Como estou indo?"

| Elemento | Veredito proposto |
|---|---|
| Vitórias, derrotas, empates e taxa (4 indicadores) | Juntar: a taxa com "25 vitórias, 20 derrotas, 0 empates" como complemento |
| Amostra repetida em cada indicador | **Feito** (issue #34): removida; o título do cartão já diz o número de batalhas |
| Troféus e variação no período | Juntar: troféus atuais com a variação ao lado |
| Gráfico de troféus no tempo | Manter; o título pode dizer a mudança no período |
| Legenda com início, fim, mínimo e máximo | Manter como alternativa em texto; encurtar |

## Aba Batalhas (decidido em 2026-12-02, no código)

**Pergunta:** "O que aconteceu nas últimas partidas?"

- **Data à esquerda, em formato curto** ("1 dez, 13:45"; decisão do usuário, #46): a data estendida era o problema. Colunas: Data, Resultado, Coroas, Troféus, Variação. A tabela segue rolando na horizontal dentro do quadro (a variação fica para rolar no celular).
- **Detalhe da batalha** (#45), sob demanda: dica ao repousar o mouse, ao tocar e pelo teclado. **O jogador à esquerda e o adversário à direita**, com os nomes das cartas empilhados (sempre 8 linhas, alinhados à esquerda e à direita) e, logo abaixo, o elixir vazado de cada um. Só nomes em texto (imagens do fan kit entram depois). Linha sem cartas e sem elixir não abre dica.
- **Cabeçalho da página** (#43): o título continua "Histórico de batalhas" e o **nome do jogador é um chip** ao lado da tag; **a quantidade de batalhas saiu do cabeçalho** (já aparece em cada visual). Sem o arquivo do nome, só a tag. A **estrela** à direita do título fixa o jogador (#44).
- **Tags recentes e fixadas** (#44): lista na tela inicial e sob o campo da barra; 10 recentes, fixadas sem limite, só neste aparelho.

## Aba Exportar (sem mudança)

**Pergunta:** "Como levo meus dados?" Um texto e dois botões; sem redundância.

## "Atualizado há X" na página do jogador (issue #52, decidido em 2026-12-03)
- **Pergunta:** "esses dados estão recentes?" **Ideia central:** uma linha curta diz há quanto tempo a coleta terminou.
- **Visual:** linha de texto acima dos chips de nome e tag ("Atualizado há 12 minutos"), que se atualiza a cada minuto; some em arquivo antigo, sem `collected_at`. Descartado: chip (o usuário preferiu a linha).
- **Sem alertas:** nada de aviso de coleta atrasada ou de lacuna; a página não é material oficial e o aviso só pesaria na tela.
- **Espaço:** menos espaço entre o título "Histórico de batalhas", a linha e os chips.

## Cadastro de tag (issue #12, aprovado em 2026-12-03)
- **Pergunta:** "minha tag não aparece; como faço para guardar meu histórico?" **Ideia central:** a tag sem dados vira um convite curto; a pessoa pede, e a página mostra o andamento.
- **Onde:** no lugar do "sem dados". Estados (aviso do catálogo, com ■ ou ▼ e texto): convite, na fila, "não achamos essa tag", indisponível, limite de pedidos e capacidade cheia.
- **Texto do pedido recebido (do usuário):** "Boa! A partir de agora seu histórico será preservado. Volte dentro de 1 hora para consultar seus dados."
- **Botão carregando:** mesmo rótulo e uma rodinha em arco com pontas redondas sobre um trilho suave (SVG, cor do texto do botão); o botão não muda de largura.
- **Só aparece com `VITE_CADASTRO_URL` e `VITE_TURNSTILE_CHAVE`;** sem elas, a página continua com o aviso de "sem dados". O captcha só carrega depois do toque no botão.
- **Pendente:** e-mail de remoção no rodapé (o usuário ainda não passou o endereço).

## FAQ e contato no rodapé (decidido em 2026-12-03)
- **Pergunta:** "como funciona, e como saio?" **Ideia central:** respostas curtas, achadas só por um link discreto no rodapé (sem menu, sem destaque).
- **Visual:** links pequenos abaixo do aviso do rodapé ("FAQ" e "Get in touch"); página `?faq=1` com um cartão por pergunta (oito) e, na de remoção, o botão de contato. O contato só aparece com `VITE_CONTATO_URL` (um `mailto:` ou endereço).
- **Remoção:** pelo contato, com a tag; paramos de coletar e removemos da página. **Texto de política: o usuário precisa confirmar o que a remoção apaga e o prazo, se houver.**
