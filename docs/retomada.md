# Retomada: estado do projeto e o que fazer no computador

Escrito em 2026-12-01 ao fim de uma sessão na nuvem (sem acesso ao computador do usuário, às credenciais do GCP nem a configurações do GitHub) e **atualizado no mesmo dia ao fim de uma sessão no computador** (análises novas, skill `storyteller`, backlog de interface), para o Claude que continuar daí. **Antes de qualquer coisa:** leia o `CLAUDE.md` deste repositório e o do `clash-royale-ingestion`, e liste as issues abertas dos dois (a fonte da verdade é o GitHub Issues; este arquivo é um retrato do momento). O quadro de issues é https://claude.ai/artifact/KmW7hB7HVdYtoP7DznHDRU (a skill `quadro-issues` o atualiza).

## O projeto em uma frase
**Data Royale**: página pública (GitHub Pages) para ver, analisar e exportar o histórico de batalhas de um jogador de Clash Royale. Fluxo: cron na VM → Python → GCS (bronze, corpo bruto) + Neon (controle) → **job que gera um CSV por jogador num bucket público** → página (Vite + TypeScript, DuckDB-WASM, Plot) que lê esse CSV. Três repositórios: `clash-royale-ingestion` (ingestão, infra, custos e o job dos CSV; guarda a umbrella #14), `data-royale` (a página, este) e `data-royale-warehouse` (dbt, **ainda não criado**).

## O que está pronto (na `main`)
- **Página** (`src/`): início com o campo de tag e o botão "Consultar"; página do jogador (`?jogador=<TAG>`, sem `#`) com abas Resumo, Batalhas, Análises e Exportar (CSV e JSON); `&aba=` abre a aba; `?lang=pt-BR|en|es` fixa o idioma (sem seletor na tela ainda). Horários no fuso do aparelho. Estados carregando, sem dados e erro de rede.
- **Aba Análises (PRs #35, #38, #39):** três seções com título preso no topo (Elixir, Cartas, Padrões) e, abaixo dele, o título do cartão. Seis análises: vazamento de elixir do jogador e do adversário, quem vazou mais, cartas do adversário (mínimo de 8 batalhas, 5 na lista, no máximo 20 barras), placares (matriz de 0 a 3 coroas) e 4 períodos do dia. Frases calculadas por jogador, com variantes para grupo vazio, taxas parecidas e amostra pequena (`src/dados/analises.ts`, testado). **Voz:** títulos em primeira pessoa, subtítulos em voz neutra. Razões e visuais descartados em `docs/historias.md`.
- **Identidade visual completa** (`docs/identidade.md`), **catálogo de componentes** (`docs/componentes.md`), **tokens** (`design/*.json` → `src/tokens.css` gerado), logotipo e ícone em curvas, fontes hospedadas, 3 idiomas (`src/i18n/`).
- **Verificação automática** (`npm run verificar`: tokens, contraste AA e daltonismo, estilo fora dos tokens, testes; `npm run verificar:peso` depois do build) rodando na CI em todo PR. **A `main` é protegida: só entra por PR com o check `verificar` verde.**
- **Skills** em `.claude/skills/`: **`storyteller`** (decide o que a tela conta, **antes** da `designer`; registra em `docs/historias.md`), `designer` (toda mudança de interface), `revisor-traducao` (todo texto), `registrar-trabalho` (issues) e `quadro-issues`. Fluxo: storyteller → designer → revisor-traducao.
- **No `clash-royale-ingestion`:** a ingestão roda; `battles.py` transforma o `battlelog` bruto em linhas de CSV (35 colunas, `docs/csv-batalhas.md`), conferido com uma amostra real de 30 batalhas. O job que publica os CSV está na `main` e roda na VM.

## O que falta, e o que depende de você ou do computador

**Dados no ar desde 2026-12-01:** bucket público `data-royale-public` (`us-central1`), segredo `pseudonym-secret` no Secret Manager (**nunca trocar**), variável de Actions `VITE_DADOS_URL` definida e job `publish` no cron da VM às 06:10 UTC, depois da coleta das 06:00. Dois jogadores têm CSV; o terceiro da watchlist vem com `battlelog` vazio. O computador do usuário tem `gcloud` e `gh` autenticados, mas **não tem Node instalado**: na sessão do computador o usuário autorizou baixar o Node 22 (nodejs.org) numa pasta temporária, o que permitiu rodar `npm run verificar`, build e `capturar.cjs` antes dos PRs. Sem isso, tipos, testes em JavaScript e build rodam só na CI do PR.

Ordem sugerida:

1. **Pendências da `clash-royale-ingestion#29`** (trabalhar naquele repositório): conferir a primeira execução automática, alerta de orçamento (falta o usuário dizer o valor), ciclo de vida do bucket, estimativa de custo e documentos de lá.
2. **Conferir as colunas** com o que os dados reais ainda não cobriram: empates, mais batalhas ranqueadas e o significado de `evolutionLevel` e do `null` em `princessTowersHitPoints`. O 2 contra 2 já passou pela transformação.
3. **Disponibilizar o bronze ao agente** (se quiser que a nuvem continue o item 1): conta de serviço só com *Storage Object Viewer* no bucket do bronze, token guardado como secret do ambiente da sessão (o usuário digita o valor; nunca no chat) e o host `storage.googleapis.com` liberado na rede do ambiente.
4. **#13 da ingestão (VM liga e desliga) e #16 (watchlist aberta, capacidade e custo):** exigem acesso ao GCP. A coleta devolve só as últimas ~30 batalhas, então quem joga mais de ~30 por dia perde as do meio com coleta diária; a view `monitoring.battle_gaps` mede isso.
5. **#18 (pedido de entrada na watchlist) e #12 (cadastro na página):** precisam de um endpoint serverless que só enfileira o pedido (valida formato, limita pedidos, captcha); a validação de que o jogador existe é feita na ingestão, do IP cadastrado. Decisão de produto já tomada: aprovação automática, qualquer pessoa pede qualquer tag. O fluxo da página (botão "Consultar", aviso "tag ainda não está no Data Royale", confirmação "pedido registrado") está em `docs/decisoes.md` (003) e na #12.
6. **#17 (warehouse com dbt):** o usuário precisa criar o repositório `data-royale-warehouse`.
7. **#3 (`.mcp.json` para registrar issues pelo VS Code):** precisa de um token do usuário. **#21 (GitHub Project):** o usuário monta na interface (regra de auto-add nos repositórios). **#22 (nome do produto):** checar domínio e contas sociais livres e decidir se o repositório de ingestão vira `data-royale-ingestion`; o risco do logotipo frente à Fan Content Policy está em `docs/identidade.md`. **#15 (termos da API):** aguardando revisão do usuário.
8. **Imagens de cartas:** o usuário disse que o fan kit (`fankit.supercell.com`) inclui as cartas; o agente na nuvem não conseguiu abrir o site. Baixar as imagens do kit, **sem modificar**, e mapear pelo id da carta que a API devolve; criar o componente de carta (imagem + nome em texto). Conferir os termos do próprio kit.
9. **Backlog de interface (pedido do usuário em 2026-12-01, nada feito ainda):** #40 (rodapé só na língua da página; confirmar a regra do inglês original), #41 (busca de tag na página do jogador ou lupa na barra), #42 (logo maior na barra), #43 (nome do jogador; **depende de `clash-royale-ingestion#38`**, o `.json` ainda não está no bucket), #44 (histórico ou favoritos de tags), #45 (detalhes da batalha ao repousar o mouse), #46 (avaliar a data à esquerda em Batalhas), **#47 (bug: contraste do texto nas células da matriz de placares)**.
10. **#14 (idiomas):** falta o seletor na barra de menu (especificação no comentário da #14: pílula com bandeira e menu das três línguas), a revisão por pessoa nativa (o glossário marca tudo como `proposta`; atenção a "etiqueta del jugador" e "elixir desperdiciado" em espanhol) e a passada de acessibilidade com leitor de tela e zoom de 200 %.
11. **Mais análises:** combos de 2, 3 e 4 cartas estão no backlog (#37; com 53 e 41 batalhas quase nenhum combo chega a 8 ocorrências); confrontos dependem de mais jogadores e da privacidade dos adversários. Os limites das análises (10 batalhas, 5 pontos, 8 cartas) valem como ponto de partida: rever com mais dados.
12. **#7:** a skill `designer` ainda não foi provada disparando sozinha; se numa tarefa de interface ela não for acionada, ajustar a descrição no `SKILL.md`.

## Atenção
- **Nunca commitar amostras do bronze** (têm nomes e tags de jogadores) nem token, DSN ou chave. A amostra usada na sessão na nuvem ficou só no disco temporário dela.
- O ambiente da nuvem só tinha `gh api` (REST); no computador o `gh` completo e o git normal funcionam. Os pequenos truques de git daquela sessão (`git fetch origin main` e usar `FETCH_HEAD`, `push.negotiate`) eram só do ambiente dela.

## Como conferir a página localmente com dados reais
1. No repositório de ingestão: `pip install -e '.[dev]'` e gerar o CSV com `publish.py` contra um GCS simulado, ou com `battles.py` (`rows_from_body`, `merge_rows`, `to_csv`) a partir de uma amostra do bronze.
2. Servir a pasta com `jogador/<TAG>.csv` com o cabeçalho `Access-Control-Allow-Origin: *` (um `http.server` com o cabeçalho acrescentado serve).
3. Aqui: `VITE_DADOS_URL=http://127.0.0.1:8001 npm run build && npx vite preview --port 4173`, e `node tools/capturar.cjs "http://localhost:4173/data-royale/?jogador=<TAG>&aba=analises" --espera ".grafico svg" --permitir 127.0.0.1:8001`. Abra as capturas **de cada aba** (`&aba=`) e nos três idiomas (`&lang=`). O `capturar.cjs` também abre a página num tema, troca para o outro e confere que as cores dos gráficos acompanham (bug real que a verificação antiga não via).

## Lições desta sessão
- **Troca de tema com a página aberta:** os gráficos leem as cores dos tokens ao desenhar; sem o redesenho (`figura.ts`), o texto ficava claro sobre fundo branco. A checagem agora está no `capturar.cjs` e no passo 5 da skill `designer`.
- **Contraste sobre cor misturada** (células com transparência) não é coberto por `verificar_contraste.py`, que compara pares de tokens: ver #47.
- **Validar com o usuário antes de produção:** para análise nova, o usuário pede um **artefato com dados reais** (protótipo) para validar raciocínio e visuais; só depois implementa. Os ajustes de conteúdo vêm numa segunda rodada.
- **Branches não somem sozinhas** depois do merge (a opção de apagar automaticamente está desligada no GitHub). Apagar só com autorização do usuário.

## Como o usuário trabalha (respeite)
- Fala português, é **analista de dados**, aprende melhor com **passos pequenos, diagramas e texto curto**, termos novos explicados na primeira vez. Prefere decidir por partes e ver o resultado antes de avançar.
- **Pragmático e 100 % focado em batalhas**; dados reais desde a primeira versão; fora de escopo: badges, temporadas, torneios, perfil e clãs. **Não** condicionar etapas a "confirmar campos" nem alertar sobre "prometer análises": já decidido. Mostrar sempre o `n`.
- **PR só quando ele pede** ("deixe em backlog" é só issue, sem código). O usuário mescla, e a `main` é protegida. **O agente registra todo trabalho em issues** (skill `registrar-trabalho`) e atualiza o quadro a cada mudança nas issues.
- Nunca colar segredo no chat; configurações do GitHub e do GCP quem faz é o usuário.
- Seja honesto sobre o que foi e o que **não** foi verificado (a sessão na nuvem achou um defeito sério, o #22, que as conferências anteriores não pegaram porque ninguém abriu a imagem de cada aba).
