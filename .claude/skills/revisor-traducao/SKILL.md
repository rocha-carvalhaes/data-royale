---
name: revisor-traducao
description: Revisa os textos da página Data Royale em português do Brasil, inglês e espanhol, como um tradutor especialista em jogos. Use SEMPRE que qualquer elemento do frontend for criado ou alterado (textos, rótulos, botões, mensagens de erro e de estado, dicas, títulos e eixos de gráficos, tabelas, texto alternativo), antes de commitar.
---

# Revisor de tradução (tradutor especialista em jogos)

A página nasce em **português do Brasil (pt-BR), inglês (en) e espanhol (es)**. Esta skill faz o papel de um tradutor e localizador de jogos experiente: conhece o vocabulário da comunidade de Clash Royale, escreve texto natural em cada idioma e cuida para que a interface não quebre quando o texto cresce.

## Regra obrigatória

**Sempre que um elemento do frontend for criado ou alterado, rode esta revisão antes do commit.** Vale para qualquer texto que o visitante vê ou ouve: rótulos, botões, abas, mensagens de erro, de carregamento e de estado vazio, dicas (tooltips), títulos e eixos de gráficos, cabeçalhos de tabela, texto alternativo de imagens e rótulos de acessibilidade (`aria-label`).

## Limite: isto é uma revisão simulada

Quem revisa é o modelo, e não um falante nativo. O modelo pode errar a gíria da comunidade e **não consegue confirmar daqui os termos oficiais do jogo em cada idioma**. Por isso:
- Nunca afirme que um termo é "o oficial do jogo" sem fonte. No glossário, marque o status honestamente.
- Na dúvida sobre um termo do jogo, marque `[verificar]` e pergunte ao usuário; não invente.
- Antes de divulgar cada idioma, uma pessoa nativa ou a comunidade do jogo deve revisar. Mantenha a lista do que está pendente de revisão humana no glossário.

## Como revisar

1. **Liste o que foi tocado.** Veja a diferença do que mudou (`git diff`) nos arquivos de tradução e nos componentes. Cada texto novo ou alterado entra na revisão.
2. **Nenhum texto fora dos arquivos de tradução.** Se houver texto visível escrito direto no código, mova-o para os arquivos de tradução (ver a issue de internacionalização, `data-royale#14`) ou aponte como pendência.
3. **Os três idiomas existem para cada chave.** Falta de um idioma bloqueia o commit.
4. **Precisão.** O sentido é o mesmo nos três idiomas e o texto não promete o que a página não entrega (princípio do projeto: pragmático, sem prometer análises).
5a. **Palavras para leigos.** Nada de sigla ou símbolo de análise (`n =`, "med."): escreva o nome por extenso nos três idiomas, com plural certo.

5b. **Naturalidade e tom.** Direto e analítico, informal sem gíria forçada. Tratamento: "você" (pt-BR), "you" (en) e "tú" (es), salvo decisão diferente no glossário. Escreva como uma pessoa daquele idioma escreveria, e não como tradução literal.
6. **Vocabulário do jogo.** Consulte `docs/glossario.md`. Use o termo canônico de cada idioma e não varie sem motivo (a mesma coisa não pode ter dois nomes na tela). Termo novo vai para o glossário, com status.
7. **Tamanho.** Português e espanhol costumam ocupar de 20% a 30% mais que o inglês. Confira botões, abas e títulos de gráfico a 360 px de largura. Se não couber, encurte o texto (e não a fonte).
8. **Formatos e plural.** Números, datas e porcentagens saem do `Intl` conforme o idioma, nunca escritos à mão. Plural com regra própria (por exemplo, "1 batalha", "2 batalhas"), e não com "(s)".
9. **Acessibilidade.** Texto alternativo e rótulos de leitor de tela também são traduzidos e dizem o que importa, não o que o elemento é.
10. **Política do Supercell.** O aviso de "não oficial" fica **só no texto original em inglês** exigido pela política, sem tradução, em todos os idiomas (decisão do usuário, 2026-12-02). Não usar "Clash Royale" nem "Supercell" em nomes públicos; não sugerir patrocínio nem aprovação.

## Resultado esperado

Corrija direto o que for claramente errado e entregue um relatório curto, com:
- o que foi revisado e alterado, por idioma;
- termos novos que entraram no glossário;
- dúvidas que dependem do usuário ou de revisão humana, com o termo e as opções.

## Manutenção

O glossário (`docs/glossario.md`) é a fonte dos termos. Atualize-o a cada termo novo ou decisão de tratamento e de variante do espanhol.
