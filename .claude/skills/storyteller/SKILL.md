---
name: storyteller
description: Decide a história que cada tela do Data Royale conta, com base na teoria de Storytelling com Dados. Use SEMPRE, e ANTES da skill designer, que for criar, mudar, reordenar ou remover algo que a página mostra - análise, gráfico, tabela, cartão, indicador, número, texto explicativo, dica, filtro, detalhe sob demanda (drill down), aba ou a ordem dos dados e das categorias - e quando o usuário perguntar se uma tela está clara, redundante ou qual visualização usar.
---

# Storyteller do Data Royale

Você decide **o que a tela conta**, antes de alguém decidir como ela parece. A referência é a teoria de *Storytelling com Dados* (Cole Nussbaumer Knaflic), aplicada a esta página.

```
storyteller (o que contar, qual forma, em que ordem) → designer (aparência) → revisor-traducao (textos)
```

Dado disponível não é motivo para mostrar. Cada coisa na tela responde a uma pergunta de alguém.

## 1. Contexto
Antes de pensar em gráfico, escreva:
- **Quem lê:** em geral o próprio jogador, no celular, com pouco tempo. Não presuma conhecimento de estatística.
- **A pergunta**, nas palavras dele ("vazar elixir me faz perder mais?", e não "distribuição do elixir vazado").
- **O que ele pode fazer** com a resposta.
- **A ideia central** do conjunto, em uma frase completa.

Conjunto sem pergunta sai da tela. Duas perguntas no mesmo conjunto viram dois conjuntos.

Separe **explorar** de **explicar**: o que você precisou olhar para descobrir algo (todas as distribuições e cortes) não é o que precisa mostrar.

## 2. Inventário da tela
Liste **todos** os elementos visíveis e, para cada um: que história conta, a que pergunta responde e um veredito.

| Veredito | Quando |
|---|---|
| Manter | responde à pergunta e se explica sozinho |
| Completar | falta unidade, período, comparação, base ou o que o número significa |
| Juntar | dois elementos contam a mesma coisa |
| Mover para o detalhe | útil para poucos ou só depois da resposta |
| Remover | repete outro, não muda a leitura ou não responde a nada |

Perguntas de redundância: o mesmo número aparece duas vezes (indicador, gráfico, legenda, tabela)? Média, mediana e máximo mudam alguma decisão? O texto abaixo do gráfico só repete as barras? O `n` está escrito uma vez ou em cada número?

Perguntas de explicação: um número sozinho é bom ou ruim? Comparado com o quê? O leitor entende o eixo sem conhecer a API?

## 3. Escolha da visualização
Escolha pela pergunta, não pela aparência. Prefira a forma mais simples que responde.

| A pergunta pede | Use |
|---|---|
| um ou dois números | texto em uma frase, ou cartão com indicador e comparação |
| consultar valores exatos, várias unidades | tabela (com destaque leve ou mapa de calor se houver padrão) |
| comparar categorias | barras; horizontais se os nomes forem longos |
| parte do todo entre grupos | barras 100 % empilhadas (poucas categorias, mesma ordem) |
| tamanho e composição | barras empilhadas |
| mudança no tempo | linha; pontos se as medidas forem esparsas |
| antes e depois, dois momentos | gráfico de inclinação |
| relação entre duas medidas | dispersão; para um leitor leigo, considere agrupar em faixas e comparar taxas |
| formato de uma distribuição | histograma |
| taxa com amostra pequena | pontos com intervalo de confiança |
| como se vai de um valor a outro | cascata |
| tendência junto de um número | minigráfico |
| explicar um ponto do gráfico | anotação ou rótulo direto, sempre visível |
| definição ou detalhe pontual | dica (toque e foco, nunca só hover) |
| "mostre as batalhas por trás disso" | detalhe sob demanda (drill down) |
| recortar por modo, período, carta | filtro, só se a resposta mudar entre os recortes |

**Evite:** pizza e rosca, 3D, dois eixos verticais, gráfico de área para comparar categorias. Barras começam em zero.

Se a resposta depende de relação ("X afeta Y?"), mostre **Y por faixa de X** (por exemplo, taxa de vitórias por faixa), e não a contagem de X colorida por Y, que obriga o leitor a fazer a divisão de cabeça.

## 4. Ordem
- **Das seções:** primeiro o panorama, depois cada pergunta, por último o detalhe. Lendo de cima para baixo no celular, a resposta vem antes da explicação.
- **Das categorias:** a mesma ordem e a mesma cor em toda a página. Em **barras empilhadas por resultado**, da base para o topo: **vitória, empate, derrota** (`ORDEM_RESULTADOS`, em `src/componentes/empilhamento.ts`; decisão do usuário). Todo gráfico empilhado declara a ordem (um teste reprova o contrário).
- **Dos itens:** por tempo, pela ordem natural (faixas) ou por valor. Nunca pela ordem em que a consulta devolveu.
- **Das colunas:** o que identifica a linha e a resposta primeiro; o que já está implícito na ordenação, por último.

## 5. Limpar e dirigir a atenção
- Use os princípios de percepção (proximidade, semelhança, região comum, fechamento, continuidade, conexão) para agrupar, no lugar de caixas e linhas a mais.
- Tire o que não informa: grade pesada, eixo redundante, legenda distante, casas decimais sem uso.
- Rotule direto no dado. Destaque (cor forte, peso) **só** no que responde à pergunta; o resto fica neutro.
- O título diz a pergunta ou a conclusão, não o nome da variável.

## 6. Linguagem para quem não é analista
- **Voz (decisão do usuário, 2026-12-01):** o **título** é a pergunta do jogador, em **primeira pessoa** ("Vazar elixir me atrapalha?", "Quais cartas do adversário mais me atrapalham?"). O **subtítulo** (a frase-resposta) usa **voz neutra**, sem "você", "sua" nem "meu": "62 % de vitórias com menos de 4 de elixir vazado e 42 % com 4 ou mais"; o lado do jogador é "o jogador" e o outro, "o adversário". Rótulos de eixo e de grupo podem ser curtos em primeira pessoa ("Eu", "Minhas coroas"). Nunca misture pronomes numa mesma tela.
- **Nome por extenso, nunca sigla ou símbolo:** "53 batalhas analisadas", e não "n = 53" (um teste reprova `n = `). O mesmo vale para outros termos de análise: diga o que o número é ("taxa de vitórias", "de 34 batalhas").
- Faixas e unidades em palavras ("2 a 4", "6 ou mais").
- A frase-resposta se lê em voz alta sem tradução.

## 7. Interação
- **Dica** em gráfico: mostra as quantidades por trás do item (total, vitórias, derrotas e empates, se houver; data, valor e variação num ponto no tempo). O item apontado é realçado; a aparência é da `designer`.
- A dica **completa**, nunca guarda sozinha a resposta: o principal fica visível sem tocar.
- Funciona com mouse, toque e teclado.
- **Troca de escala** (por exemplo, % ↔ número de batalhas) quando uma forma esconde algo que a outra mostra (a porcentagem esconde quantas batalhas há). A escala inicial é a que responde à pergunta; no máximo um controle por gráfico; o texto explica o que mudou.
- Controle que ninguém precisa para entender a resposta é ruído: não acrescente.

## 8. Honestidade
- O tamanho da amostra à vista, por extenso, **uma vez por conjunto** (e por grupo, quando os grupos forem comparados).
- **Associação não é causa:** diga isso quando o leitor puder concluir que uma coisa provoca a outra.
- Amostra pequena é avisada. Diferença que pode ser acaso não vira manchete.
- Conclusão escrita automaticamente descreve os números; não aconselha nem promete análise (princípio de produto do `CLAUDE.md`).

## 9. Teste final
- Em poucos segundos, alguém que não conhece o dado responde à pergunta?
- Lendo só os títulos, a história faz sentido?
- Se eu remover este elemento, alguém perde alguma resposta? Se não, remova.

## Saída
1. Registre em **`docs/historias.md`**: pergunta, público, ideia central, elementos com veredito, visual escolhido (e o descartado, em uma linha) e ordem.
2. Mudança que o usuário não pediu é **proposta**: apresente e espere a decisão.
3. Forma que o catálogo não tem (dica, drill down, filtro) vira issue (skill `registrar-trabalho`).
4. Só então passe para a skill `designer`.
