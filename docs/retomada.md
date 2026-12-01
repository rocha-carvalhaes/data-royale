# Retomada: estado do projeto e o que fazer no computador

Escrito em 2026-12-01 ao fim de uma sessão na nuvem (sem acesso ao computador do usuário, às credenciais do GCP nem a configurações do GitHub), para o Claude que continuar daí. **Antes de qualquer coisa:** leia o `CLAUDE.md` deste repositório e o do `clash-royale-ingestion`, e liste as issues abertas dos dois (a fonte da verdade é o GitHub Issues; este arquivo é um retrato do momento). O quadro de issues é https://claude.ai/artifact/KmW7hB7HVdYtoP7DznHDRU (a skill `quadro-issues` o atualiza).

## O projeto em uma frase
**Data Royale**: página pública (GitHub Pages) para ver, analisar e exportar o histórico de batalhas de um jogador de Clash Royale. Fluxo: cron na VM → Python → GCS (bronze, corpo bruto) + Neon (controle) → **job que gera um CSV por jogador num bucket público** → página (Vite + TypeScript, DuckDB-WASM, Plot) que lê esse CSV. Três repositórios: `clash-royale-ingestion` (ingestão, infra, custos e o job dos CSV; guarda a umbrella #14), `data-royale` (a página, este) e `data-royale-warehouse` (dbt, **ainda não criado**).

## O que está pronto (na `main`)
- **Página** (`src/`): início com o campo de tag e o botão "Consultar"; página do jogador (`?jogador=<TAG>`, sem `#`) com abas Resumo, Batalhas, Análises (vazamento de elixir) e Exportar (CSV e JSON); `&aba=` abre a aba; `?lang=pt-BR|en|es` fixa o idioma (sem seletor na tela ainda). Estados carregando, sem dados e erro de rede.
- **Identidade visual completa** (`docs/identidade.md`), **catálogo de componentes** (`docs/componentes.md`), **tokens** (`design/*.json` → `src/tokens.css` gerado), logotipo e ícone em curvas, fontes hospedadas, 3 idiomas (`src/i18n/`).
- **Verificação automática** (`npm run verificar`: tokens, contraste AA e daltonismo, estilo fora dos tokens, testes; `npm run verificar:peso` depois do build) rodando na CI em todo PR. **A `main` é protegida: só entra por PR com o check `verificar` verde.**
- **Skills** em `.claude/skills/`: `designer` (toda mudança de interface), `revisor-traducao` (todo texto), `registrar-trabalho` (issues) e `quadro-issues`.
- **No `clash-royale-ingestion`:** a ingestão roda; `battles.py` transforma o `battlelog` bruto em linhas de CSV (35 colunas, `docs/csv-batalhas.md`), conferido com uma amostra real de 30 batalhas. **Ver "Atenção" abaixo: esse código pode estar fora da `main`.**

## O que falta, e o que depende de você ou do computador
Ordem sugerida para o computador:

1. **Fechar a #29 (o caminho crítico de dados).** Sem o bucket, a página publicada mostra "sem dados" para qualquer tag.
   - Escrever o job que lista os objetos do bronze por `tag=<TAG>`, transforma com `battles.py` e **junta pelo `battle_id`** (idempotente, incremental) em `jogador/<TAG>.csv`; registrar sucesso e falha no `run_log`. Testes com um GCS simulado em memória; depois rodar contra o bronze real (**exige credencial do GCP, que a sessão na nuvem não tem**).
   - Conferir as colunas contra o que a amostra **não** cobriu: outros modos de jogo, 2 contra 2 e empates. O significado de `evolutionLevel` (aparecem 1 e 2) e do `null` em `princessTowersHitPoints` não está confirmado.
   - Criar o **bucket público** separado do bronze, com CORS para o domínio da página e ciclo de vida; estimar o custo (30 batalhas ≈ 17,6 KB de CSV, ≈ 590 bytes por batalha).
   - **Decidido pelo usuário (2026-12-01):** bucket público do Google (opção A), **sem servidor intermediário** (o servidor que ele já tem para outro app está fora do projeto), leitura sem listagem, cache curto, alerta de orçamento e CORS só para a página; e **pseudonimização dos adversários** (`opponent_name` sai; `opponent_tag` e `teammate_tag` viram identificador estável por HMAC com segredo só no ambiente da ingestão). Detalhes em `clash-royale-ingestion/docs/retomada.md`. **O job (`publish.py`) e a pseudonimização já estão escritos e testados** (10 testes, mais uma passada com a amostra real: 84 nomes, tags e clãs do bruto, nenhum no CSV); falta criar o bucket e rodar a primeira rodada, pelo Cloud Shell (`deploy/primeira-rodada-cloudshell.md` na ingestão). A página já não lê `opponent_name`.
2. **Ligar a página ao bucket:** definir a variável de Actions `VITE_DADOS_URL` (Settings > Secrets and variables > Actions > Variables; o `pages.yml` já a repassa ao build) com o endereço do bucket, sem barra no fim, e fazer um push na `main`. Conferir no site publicado com uma tag real.
3. **Disponibilizar o bronze ao agente** (se quiser que a nuvem continue o item 1): conta de serviço só com *Storage Object Viewer* no bucket do bronze, token guardado como secret do ambiente da sessão (o usuário digita o valor; nunca no chat) e o host `storage.googleapis.com` liberado na rede do ambiente.
4. **#13 da ingestão (VM liga e desliga) e #16 (watchlist aberta, capacidade e custo):** exigem acesso ao GCP. A coleta devolve só as últimas ~30 batalhas, então quem joga mais de ~30 por dia perde as do meio com coleta diária; a view `monitoring.battle_gaps` mede isso.
5. **#18 (pedido de entrada na watchlist) e #12 (cadastro na página):** precisam de um endpoint serverless que só enfileira o pedido (valida formato, limita pedidos, captcha); a validação de que o jogador existe é feita na ingestão, do IP cadastrado. Decisão de produto já tomada: aprovação automática, qualquer pessoa pede qualquer tag. O fluxo da página (botão "Consultar", aviso "tag ainda não está no Data Royale", confirmação "pedido registrado") está em `docs/decisoes.md` (003) e na #12.
6. **#17 (warehouse com dbt):** o usuário precisa criar o repositório `data-royale-warehouse`.
7. **#3 (`.mcp.json` para registrar issues pelo VS Code):** precisa de um token do usuário. **#21 (GitHub Project):** o usuário monta na interface (regra de auto-add nos repositórios). **#22 (nome do produto):** checar domínio e contas sociais livres e decidir se o repositório de ingestão vira `data-royale-ingestion`; o risco do logotipo frente à Fan Content Policy está em `docs/identidade.md`. **#15 (termos da API):** aguardando revisão do usuário.
8. **Imagens de cartas:** o usuário disse que o fan kit (`fankit.supercell.com`) inclui as cartas; o agente na nuvem não conseguiu abrir o site. Baixar as imagens do kit, **sem modificar**, e mapear pelo id da carta que a API devolve; criar o componente de carta (imagem + nome em texto). Conferir os termos do próprio kit.
9. **#14 (idiomas):** falta o seletor na tela, a revisão por pessoa nativa (o glossário marca tudo como `proposta`; atenção a "etiqueta del jugador" e "elixir desperdiciado" em espanhol) e a passada de acessibilidade com leitor de tela e zoom de 200 %.
10. **Mais análises** (combinações de cartas, confrontos): só depois de ter dados reais de mais jogadores e de decidir a privacidade dos adversários.
11. **#7:** a skill `designer` ainda não foi provada disparando sozinha; se numa tarefa de interface ela não for acionada, ajustar a descrição no `SKILL.md`.

## Atenção
- **Verifique se o `battles.py` e o `docs/csv-batalhas.md` estão na `main` do `clash-royale-ingestion`.** Ficaram numa branch (`ccr-c5f7d48f-s7pj7e`, commits `8c5b8d8` e `b19c2c4`) e o PR pode ainda não ter sido aberto. Sem eles na `main`, o item 1 recomeça do zero.
- **Nunca commitar amostras do bronze** (têm nomes e tags de jogadores) nem token, DSN ou chave. A amostra usada na sessão na nuvem ficou só no disco temporário dela.
- O ambiente da nuvem só tinha `gh api` (REST); no computador o `gh` completo e o git normal funcionam. Os pequenos truques de git daquela sessão (`git fetch origin main` e usar `FETCH_HEAD`, `push.negotiate`) eram só do ambiente dela.

## Como conferir a página localmente com dados reais
1. No repositório de ingestão: `pip install -e '.[dev]'` e gerar o CSV com `battles.py` (`rows_from_body`, `merge_rows`, `to_csv`) a partir de uma amostra do bronze.
2. Servir a pasta com `jogador/<TAG>.csv` com o cabeçalho `Access-Control-Allow-Origin: *` (um `http.server` com o cabeçalho acrescentado serve).
3. Aqui: `VITE_DADOS_URL=http://127.0.0.1:8001 npm run build && npx vite preview --port 4173`, e `node tools/capturar.cjs "http://localhost:4173/data-royale/?jogador=<TAG>&aba=analises" --espera ".grafico svg" --permitir 127.0.0.1:8001`. Abra as capturas.

## Como o usuário trabalha (respeite)
- Fala português, é **analista de dados**, aprende melhor com **passos pequenos, diagramas e texto curto**, termos novos explicados na primeira vez. Prefere decidir por partes e ver o resultado antes de avançar.
- **Pragmático e 100 % focado em batalhas**; dados reais desde a primeira versão; fora de escopo: badges, temporadas, torneios, perfil e clãs. **Não** condicionar etapas a "confirmar campos" nem alertar sobre "prometer análises": já decidido. Mostrar sempre o `n`.
- **PR só quando ele pede.** O usuário mescla, e a `main` é protegida. **O agente registra todo trabalho em issues** (skill `registrar-trabalho`) e atualiza o quadro a cada mudança nas issues.
- Nunca colar segredo no chat; configurações do GitHub e do GCP quem faz é o usuário.
- Seja honesto sobre o que foi e o que **não** foi verificado (a sessão na nuvem achou um defeito sério, o #22, que as conferências anteriores não pegaram porque ninguém abriu a imagem de cada aba).
