# CLAUDE.md

**Data Royale**: página pública de análise de batalhas de Clash Royale, publicada no GitHub Pages.
Faz parte de um projeto com três repositórios:

| Repositório | Papel | Situação |
|---|---|---|
| `clash-royale-ingestion` | ingestão do `battlelog` (cron → GCS bronze + Neon), infra, custos e monitoramento; guarda a issue guarda-chuva (#14) | existe |
| `data-royale-warehouse` | warehouse com dbt (bronze → silver → gold) | ainda não criado |
| `data-royale` (este) | a página: análises, exportação do histórico e cadastro de tag | existe; página do jogador e exportação funcionando com dados reais |

## Estado atual

Página no ar com a identidade visual aplicada: início (campo de tag e "Consultar") e página do jogador com abas Resumo, Batalhas, Análises (Elixir, Cartas e Padrões) e Exportar (CSV e JSON), barra de navegação, nome do jogador, tags recentes e fixadas (só no aparelho), detalhe de cada batalha e a linha **"Atualizado há X"**, lendo o CSV e o JSON do bucket público `data-royale-public` (variável de Actions `VITE_DADOS_URL`). Desde 2026-12-03 a coleta é **adaptativa e a publicação é encadeada** (dado de até 1 h), há **reconciliação diária, Healthchecks e monitor sintético** (`.github/workflows/monitor.yml`), e o **cadastro de tag** está no ar: convite onde antes aparecia "sem dados" (`VITE_CADASTRO_URL` e `VITE_TURNSTILE_CHAVE`), **FAQ** em `?faq=1` e contato no rodapé (`VITE_CONTATO_URL`). Faltam o procedimento de remoção (hoje manual), a análise dos pedidos recusados (`clash-royale-ingestion#60`), as pendências do bucket (`clash-royale-ingestion#29`), mais análises (combos e confrontos) e a prova de que a skill `designer` (#7) dispara sozinha. A identidade (#6) está em `docs/identidade.md`, os componentes em `docs/componentes.md` e as decisões técnicas em `docs/decisoes.md`. O plano geral está em `rocha-carvalhaes/data-royale#3` e a sincronização em `#51`. **Estado e pendências: `docs/retomada.md`.**

## Stack e comandos

- **Vite 8 + TypeScript, sem framework de interface.** DuckDB-WASM (SQL no navegador, versão **estável** 1.32.0) e Observable Plot (gráficos). Versões fixadas em `package.json`; só atualizar para versões estáveis (sem `-dev`).
- Instalar: `npm ci`. Desenvolver: `npm run dev`. Tipos: `npm run typecheck`. Build: `npm run build` (gera `dist/`).
- Base de caminhos `/data-royale/` em `vite.config.ts`; trocar para `/` se houver domínio próprio.
- **O DuckDB-WASM pesa de 36 a 41 MB por motor (cerca de 8 a 9 MB comprimidos).** Carregar só sob demanda, nas telas que consultam dados, nunca na entrada da página.
- Verificação da stack: abrir a página com `?smoke=1` carrega o DuckDB-WASM e o Plot, roda um SQL, lê e exporta um CSV, gera um JSON em JavaScript e gera um gráfico, marcando `data-sql`, `data-csv`, `data-csv-saida`, `data-json-saida` e `data-plot` no `<html>` (esperado: `42`, `8`, `3`, `2`, `svg`). Não faz parte do produto.
- **Regra do DuckDB-WASM:** só CSV roda sem dependência externa. `read_json`, `COPY ... TO JSON` e todo o Parquet baixam extensões de `extensions.duckdb.org` em tempo de execução, então **não usar**. Dados para análise em CSV; o JSON de exportação é gerado em JavaScript (ver `docs/decisoes.md`, decisão 002).
- Publicação: GitHub Actions (`.github/workflows/pages.yml`) a cada push na `main`. Depende de Settings → Pages → Source = GitHub Actions, que o usuário configura na interface do GitHub.

## Dados da página

- **Variáveis de build** (Settings → Variables do Actions, repassadas por `pages.yml`; **toda variável nova precisa entrar também no `pages.yml`**): `VITE_DADOS_URL`, `VITE_CADASTRO_URL` (endpoint do Cloud Run), `VITE_TURNSTILE_CHAVE` (chave **pública**) e `VITE_CONTATO_URL` (`mailto:` ou endereço). Sem as três últimas, a página não oferece o cadastro nem mostra o contato.
- A página lê `jogador/<TAG>.csv` do bucket público indicado em **`VITE_DADOS_URL`** (variável de build, sem barra no fim; ver `src/config.ts`). Sem a variável, o endereço é relativo ao site e a página mostra "sem dados". O endereço publicado é `https://storage.googleapis.com/data-royale-public` (leitura pública sem listagem, CORS só para `https://rocha-carvalhaes.github.io`, então o navegador em `localhost` não lê esse bucket). O bucket e o job que gera os CSV são da `clash-royale-ingestion#29`; colunas em `clash-royale-ingestion/docs/csv-batalhas.md`.
- Páginas: início (`?`, campo de tag e "Consultar") e jogador (`?jogador=<TAG>`, sem `#`); `?lang=pt-BR|en|es` força o idioma. A página do jogador carrega o DuckDB-WASM e o Plot só ali.
- Para conferir localmente com dados reais sem publicar: gerar o CSV com `battles.py` a partir de uma amostra do bronze, servir a pasta com CORS (`python3 -m http.server` com cabeçalho `Access-Control-Allow-Origin`) e fazer `VITE_DADOS_URL=http://127.0.0.1:8001 npm run build && npx vite preview`. **Nunca commitar amostras do bronze**: têm dados de jogadores.

## Princípios de produto (decisão do usuário, 2026-11-30)

- Pragmático e 100% focado em batalhas. A página analisa e entrega o que o dado tem, **sem prometer análises**.
- Dados reais desde a primeira versão, sem protótipo com dados de exemplo.
- Fora de escopo: badges, temporadas, torneios, perfil e clãs.
- Público geral, aprovação automática do cadastro e qualquer pessoa pode pedir qualquer tag.
- Primeira oferta: exportar o histórico guardado (**CSV e JSON**; Parquet foi descartado), depois análises sobre combinações de cartas, vazamento de elixir e confrontos, conforme o dado permitir.
- Não condicionar etapas a "confirmar campos" nem alertar sobre prometer análises: o usuário já decidiu.
- O usuário é analista de dados. Mostrar sempre o tamanho da amostra nas análises, por extenso ("batalhas analisadas", nunca `n =`): o público da tela é o jogador leigo. O nome do produto pode mudar na identidade visual, então não espalhar o nome em código e domínios sem necessidade.

## Decisões de design e de idioma (usuário, 2026-11-30)

- **Dispositivo guia: celular primeiro**, ampliando para o computador (mais colunas e mais detalhe visível). Hipótese de público, ainda não medido.
- **Densidade: resumo primeiro, detalhe sob demanda.** Números-chave no topo; o resto abre sob demanda no celular e fica mais visível no computador.
- **Tema:** claro e escuro, seguindo o aparelho, com variáveis de design.
- **Idiomas desde a primeira versão: português do Brasil, inglês e espanhol** (issue #14). Nenhum texto visível fora dos arquivos de tradução; português e espanhol ocupam de 20% a 30% mais espaço que o inglês, então testar o layout a 360 px nos três.
- **Toda criação ou mudança no que a tela mostra** (dado, gráfico, tabela, indicador, texto de análise, ordem) passa **primeiro** pela skill `storyteller` (`.claude/skills/storyteller/SKILL.md`: pergunta do jogador, redundância, visualização e ordem; registro em `docs/historias.md`).
- **Toda criação ou mudança de interface passa pela skill `designer`** (`.claude/skills/designer/SKILL.md`: tokens, catálogo, estados, acessibilidade, política do Supercell e verificação no navegador com `node tools/capturar.cjs`).
- **Toda criação ou mudança de elemento do frontend passa pela skill `revisor-traducao`** (`.claude/skills/revisor-traducao/SKILL.md`) antes do commit. Os termos do jogo ficam em `docs/glossario.md`. A revisão é simulada pelo modelo e não substitui uma pessoa nativa.
- **Espanhol neutro latino-americano. Tom da marca: direto e analítico** (confirmado em 2026-11-30).
- **Tipografia e cores (decididas em 2026-12-01, detalhes em `docs/identidade.md`):** títulos em **Titan One** (nunca em números), texto corrido em **Inter** e **todos os números em JetBrains Mono** (algarismos tabulares). Barra de navegação **preta**, fundo **azul**, **azul = você, verde claro vibrante = vitória, bordô = derrota**, cinza = empate e adversário. A cor nunca é a única informação (formas ▲ ▼ ■). As fontes são hospedadas no próprio site. Sem contorno, relevo ou sombra nas letras, sem dourado, coroa nem botões com relevo (política do Supercell, `clash-royale-ingestion#15`).
- **Consistência visual imposta por ferramentas (issue #16, requisito do usuário de 2026-11-30):** qualquer elemento, em qualquer página e nível de hierarquia (texto por nível, link, botão, menu e itens, modal, dica, aba, tabela, gráfico etc.), segue a mesma identidade visual. O desenvolvimento é feito por agentes que não lembram o que foi feito antes e escolhem estilos diferentes, então o padrão é garantido por **verificação automática**, e não por instrução. Enquanto o catálogo de componentes não existir: **não construir telas das features (#10 a #13)** e **nunca escolher cor, fonte, tamanho ou espaçamento solto nem estilizar um elemento direto**. Depois que existir: usar só os componentes do catálogo, e precisando de um papel novo, abrir uma issue em vez de improvisar. O esqueleto atual da página é anterior ao catálogo e será migrado.
- **Gráficos no estilo limpo e layout em abas** (decididos em 2026-12-01, ver `docs/identidade.md`): a página do jogador tem as abas Resumo, Batalhas, Análises e Exportar; gráficos com eixos leves, rótulos diretos e o tamanho da amostra sempre à vista; segmentos que se tocam separados por 2 px. As cores seguem `design/cores.json`, validadas por `python3 tools/verificar_contraste.py`.
- Decidido em 2026-12-01: sem menu; botão único "Consultar"; logotipo versão A sem contorno (`docs/identidade.md`, `tools/gerar_logotipo.py`); catálogo de componentes aprovado (`docs/componentes.md`). Tokens de espaçamento, raio e texto em `design/tokens.json`, com `tools/gerar_tokens.py` gerando `src/tokens.css`. **Antes de qualquer commit de frontend, rodar `npm run verificar`** (tokens, contraste, estilo e testes; a CI roda o mesmo): reprova cor, fonte, tamanho, espaçamento, raio e sombra fora dos tokens, estilo inline e elementos de formulário fora de `src/componentes/`. Exceções só em `design/estilo-excecoes.json`, com motivo. Ícone decidido (D e R, fundo preto) e imagens de cartas do fan kit permitidas, sem modificar (`docs/identidade.md`).

## Restrições da plataforma

- **GitHub Pages é estático e público:** sem segredos, sem backend. Repositório público.
- **A página nunca chama a API do Clash Royale.** A chave é presa a IP e o portal exige um servidor. Os dados vêm de arquivos gerados a partir do bronze (job descrito em `data-royale#3`), lidos de um bucket público separado do bronze.
- **Cadastro de tag:** a página chama um endpoint serverless que só enfileira o pedido (valida o formato, limita pedidos, usa captcha). A validação de que o jogador existe acontece na ingestão, do IP cadastrado (`clash-royale-ingestion#18`).

## Regras de marca e de política (Fan Content Policy do Supercell, `clash-royale-ingestion#15`)

- **Aviso obrigatório e legível no rodapé, só no texto original em inglês, em todos os idiomas** (decisão do usuário, 2026-12-02; sem tradução ao lado): "This material is unofficial and is not endorsed by Supercell. For more information see Supercell's Fan Content Policy: www.supercell.com/fan-content-policy."
- Não usar "Clash Royale" nem "Supercell" em domínios, contas sociais ou nomes públicos. O nome "Data Royale" contém "Royale"; o risco está registrado em `clash-royale-ingestion#22`.
- Não criar a impressão de patrocínio. Não modificar ativos do jogo; se usar imagens, só as oficiais do fan kit, sem alterações.
- Sem cobrança de qualquer tipo, salvo anúncios ou doações puras. Plano pago exige aprovação escrita do Supercell.
- A permissão do Supercell é revogável a qualquer momento, sem aviso.

## Segredos

Nada de segredos neste repositório: ele é público e vira site estático. Chaves, tokens e URLs de serviços ficam fora do git.

## Convenções

- Código, comentários e commits em português; identificadores em inglês.
- Commits citam a issue: `Refs #n` no corpo (issues deste repositório) ou `Refs rocha-carvalhaes/clash-royale-ingestion#n` (issues do repositório de ingestão).

## Registro de trabalho

Todo trabalho novo é registrado no GitHub Issues deste repositório (https://github.com/rocha-carvalhaes/data-royale/issues). **O agente é o responsável por esse registro**, usando a skill `registrar-trabalho` (`.claude/skills/registrar-trabalho/SKILL.md`). Ao fim de cada resposta que muda o estado do trabalho, o agente revisa as issues afetadas e as atualiza (passo 7 da skill). **O quadro de issues (https://claude.ai/artifact/KmW7hB7HVdYtoP7DznHDRU) deve ser atualizado sempre que houver qualquer mudança nas issues**, de qualquer repositório, com a skill `quadro-issues` (passo 8 da skill de registro). Tipos nativos: `Feature`, `Bug`, `Task`. Labels de área: `area:app` (a página), `area:ai` (agentes e harness) e `data` (mudança em dados ou contratos de dados). Trabalho de ingestão, infra, custos e monitoramento vai para `clash-royale-ingestion`; modelos dbt, para `data-royale-warehouse` quando existir. A iniciativa guarda-chuva é `rocha-carvalhaes/clash-royale-ingestion#14`.

## Pendências

**Para retomar o trabalho, leia `docs/retomada.md`** (estado, o que depende do computador e do usuário, como o usuário trabalha). A fonte da verdade é a lista de issues abertas, não este arquivo. Ao retomar o trabalho, comece listando as issues abertas (comandos `gh api` na skill `registrar-trabalho`).
