---
name: registrar-trabalho
description: Registra no GitHub Issues todo trabalho novo da página Data Royale (feature, bug, task). Use ao começar, ao commitar e ao concluir qualquer trabalho, e sempre que surgir um problema ou ideia nova durante uma tarefa.
---

# Registrar trabalho no GitHub Issues

O backlog da página vive em https://github.com/rocha-carvalhaes/data-royale/issues. O agente é o responsável por mantê-lo atualizado. Trabalho sem issue não existe para o projeto.

## Ferramentas

`R` = `repos/rocha-carvalhaes/data-royale`. Use **`gh api` (REST)**: em sessões na nuvem as ferramentas `mcp__github__*` foram retiradas e o GraphQL é recusado, então `gh issue ...`, `gh label list` e similares falham. Corpos de issue e comentários vão em arquivo (`-F body=@arquivo.md`), de preferência no diretório temporário da sessão. O repositório precisa estar anexado à sessão (`add_repo`).

| Ação | Comando |
|---|---|
| Listar abertas | `gh api 'R/issues?state=open&per_page=100' --jq '.[] \| select(.pull_request\|not) \| "#\(.number) [\(.type.name)] \(.title)"'` |
| Ler uma issue | `gh api R/issues/N` |
| Criar | `gh api R/issues -X POST -f title='...' -F body=@arq.md -f type=Task -f 'labels[]=area:app'` (o JSON devolvido traz `number` e `id`) |
| Comentar | `gh api R/issues/N/comments -X POST -F body=@arq.md` |
| Editar corpo ou título | `gh api R/issues/N -X PATCH -F body=@arq.md -f title='...'` |
| Fechar | `gh api R/issues/N -X PATCH -f state=closed -f state_reason=completed` (ou `not_planned`) |
| Sub-issue | `gh api R/issues/PAI/sub_issues -X POST -F sub_issue_id=ID_DA_FILHA` (o `id` vem do JSON da criação, não é o número) |

Labels inexistentes são criadas automaticamente ao aplicar na criação. Se o `gh` não existir ou a API recusar, **avise o usuário na resposta final** com o texto pronto da issue. Nunca pule o registro em silêncio.

## Classificação

Tipo (campo nativo `type`):

| Tipo | Quando |
|---|---|
| `Feature` | funcionalidade nova ou evolução da página |
| `Bug` | comportamento errado, página quebrada, dado exibido incorreto |
| `Task` | manutenção, configuração, publicação, documentação, investigação |

Labels: `area:app` (a página), `area:ai` (agentes, harness, skills) e `data` (a mudança altera arquivos de dados ou contratos de dados consumidos pela página).

## Roteamento entre repositórios

| Repositório | Cuida de |
|---|---|
| `data-royale` (este) | a página: interface, exportação, cadastro de tag no lado da página |
| `clash-royale-ingestion` | ingestão, infra, custos, monitoramento, job que gera os arquivos de dados, endpoint de fila e as iniciativas que cruzam repositórios (guarda-chuva #14) |
| `data-royale-warehouse` | modelos dbt (ainda não criado) |

- Issue de uma só área vai para o repositório dessa área. Para registrar em outro repositório, ele precisa estar anexado à sessão; sem isso, registre aqui e avise o usuário.
- Iniciativa que cruza repositórios fica na issue guarda-chuva de `clash-royale-ingestion`; as filhas ligam como sub-issues, inclusive entre repositórios.

## Fluxo

1. **Antes de começar** qualquer trabalho novo, busque issue parecida na lista de abertas, aqui e, se couber, no repositório de ingestão. Se existir, use-a e comente nela; não duplique.
2. **Se não existir, crie** (ver a tabela acima): título curto no imperativo em português, `type`, labels e corpo com **Contexto**, **Critério de pronto** (checklist) e, se couber, **Impacto**.
3. **Problema encontrado no meio de outra tarefa**: abra issue separada. Se for parte de um trabalho maior, crie a issue e vincule-a como sub-issue do pai com o `id` devolvido na criação.
4. **Ao commitar**, cite a issue na mensagem: `Refs #n` no corpo (para issue de outro repositório: `Refs rocha-carvalhaes/clash-royale-ingestion#n`). `Closes #n` só se o commit chega à branch padrão; em branch de sessão, feche manualmente (passo 5).
5. **Ao concluir**: comente o resultado (o que mudou, arquivos principais, como validar) e feche com `state_reason=completed`. Marque os itens do checklist no corpo. Abandonada fecha como `not_planned`; duplicada, como `duplicate`.
6. **Na resposta final ao usuário**, diga em uma linha quais issues foram criadas, comentadas ou fechadas, com o número.
7. **Revisão ao fim da resposta.** Antes de enviar uma resposta que mudou o estado do trabalho (um commit, uma decisão do usuário, uma etapa concluída, uma informação nova que afeta uma issue), reveja as issues abertas relacionadas ao que mudou, neste repositório e no de ingestão quando couber: confira o corpo, os critérios de pronto e o estado contra a realidade. Marque critérios cumpridos (editando o corpo), comente quando a situação mudou, feche o que terminou e leve as decisões do usuário para a issue certa. Olhe só as issues afetadas, não o backlog inteiro. Respostas que são só conversa (explicação, opinião, pergunta) não precisam de revisão. Na dúvida sobre um critério cumprido (por exemplo, se depende de confirmação do usuário), deixe-o aberto e pergunte, sem marcar. Diga na mesma linha do passo 6 o que foi atualizado, por exemplo "Atualizei #4 (stack escolhida)"; se nada precisou mudar, não diga nada.
8. **Atualizar o quadro (obrigatório).** Sempre que houver qualquer mudança em issues (criar, editar, comentar, fechar, reabrir, vincular sub-issue), em qualquer dos repositórios, o quadro de issues deve ser atualizado antes de encerrar a resposta, com a skill `quadro-issues`. Uma vez por resposta, depois de todas as mudanças. Se não for possível, avise o usuário de que o quadro ficou desatualizado.

## Regras

- Idioma: português. Identificadores de código em inglês.
- Nunca coloque segredos nas issues: este repositório é público.
- Todo comentário ou corpo de issue escrito pelo agente termina com:
  `---` e `_Generated by [Claude Code](https://claude.ai/code)_`
- Não feche issue de outra pessoa nem reabra issue fechada sem pedido; abra uma nova referenciando a antiga.
- Mudança trivial (typo, formatação) não precisa de issue própria; cite-a no comentário da issue relacionada, se houver.
- Ao final de uma sessão com trabalho pendente, deixe a issue aberta com um comentário de estado (o que foi feito, o que falta) para a próxima sessão retomar sem depender de contexto de conversa.
