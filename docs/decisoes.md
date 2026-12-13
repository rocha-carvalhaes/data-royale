# Decisões

## 001. Stack da página (2026-11-30, issue #4)

**Decisão:** Vite 8 com TypeScript, sem framework de interface. DuckDB-WASM para SQL e leitura de Parquet e CSV no navegador, e Observable Plot para gráficos.

**Por quê**
- A página é estática (GitHub Pages) e analítica: o valor está em consultar e visualizar dados no navegador, e o usuário domina SQL.
- Menos peças para aprender e para o agente manter. Os tokens da identidade visual entram como variáveis de CSS.
- DuckDB-WASM e Plot funcionam em qualquer das stacks avaliadas, então a escolha foi do "casco" em volta.

**Alternativas descartadas**
- **Vite com Svelte:** a mesma base com framework de interface. Pode ser somado depois se as telas crescerem.
- **Astro:** gerador de sites estáticos com ilhas de interatividade; mais conceitos novos para um site com poucas telas.
- **Observable Framework:** feito para dados, mas a última publicação no npm é de 2026-04-06, enquanto Vite, Astro, Svelte, DuckDB-WASM e Plot tiveram publicação em novembro de 2026. Não foi testado.

Nenhuma das alternativas foi testada na prática; a comparação usou o registro do npm (versões, datas e licenças).

**Validação** (Chromium, tela de celular):
- Build e checagem de tipos passam.
- Com `?smoke=1`: SQL executa, o Plot gera um SVG, um CSV é lido e exportado, e um JSON é gerado em JavaScript, sem erros. Esse teste rodou com `extensions.duckdb.org` **bloqueado** e a página não tentou acessá-lo nenhuma vez.
- A página normal não baixa os motores do DuckDB.
- No site publicado no GitHub Pages (2026-11-30, ainda na versão de desenvolvimento do DuckDB-WASM), SQL e gráfico passaram, com o `.wasm` servido como `application/wasm`. O site ainda não foi verificado com a versão estável.

**Riscos e consequências**
- **Peso do DuckDB-WASM:** cada motor tem de 36 a 41 MB (cerca de 8 a 9 MB comprimidos). Carregar só sob demanda, nas telas que consultam dados. O `dist/` inclui dois motores (compatibilidade e desempenho), cerca de 77 MB no total, o que cabe nos limites de arquivo do GitHub Pages.
- **Banda do GitHub Pages:** o GitHub Pages tem limite suave de uso mensal (confirmar o valor atual). Se o tráfego crescer, servir os motores por uma CDN pública; o DuckDB-WASM suporta isso.
- **Roteamento:** sem framework, as telas por jogador precisam de roteamento simples feito à mão (por exemplo, por parâmetro de URL).
- **Base de caminhos:** `/data-royale/`. Com domínio próprio, trocar para `/` em `vite.config.ts`.
- **Versão fixada: `1.32.0` (estável).** A stack nasceu na `1.33.1-dev57.0` porque o `latest` do npm aponta para uma versão de desenvolvimento e o pacote foi instalado sem conferir isso. Ao atualizar, usar só versões estáveis (sem `-dev`).
- **Não testado:** leitura de um CSV por HTTP direto de um bucket (exige CORS no bucket).

## 002. Exportação só em CSV e JSON (2026-11-30, issues #4 e `clash-royale-ingestion#23`)

**Decisão do usuário:** o histórico é exportado em **CSV e JSON**. Parquet não é oferecido: não faz sentido para o público da página.

**O que os testes mostraram sobre o DuckDB-WASM**
- **CSV:** ler e exportar funciona sem nenhum acesso externo.
- **Parquet** e o **JSON do DuckDB** (`read_json`, `COPY ... TO JSON`) são extensões que o DuckDB-WASM baixa de `extensions.duckdb.org` na hora do uso. Com o host inacessível, falham com erros enganosos (`NetworkError` e `RuntimeError: function signature mismatch`).

**Consequências**
- Os dados para análise ficam em **CSV**, lidos pelo DuckDB sem dependência externa.
- O **JSON de exportação é gerado em JavaScript** a partir do resultado da consulta (convertendo `BigInt` em número), nunca pelo DuckDB.
- Nenhum código da página pode usar `read_json`, `read_parquet` nem `COPY ... TO` em JSON ou Parquet.

## 003. Um único botão "Consultar" (2026-12-01, usuário)

**Decisão:** em vez de dois botões (ver jogador e cadastrar tag), a página tem um campo de tag e **um botão "Consultar"** (pt-BR: Consultar; en: Look up; es: Consultar, a revisar com `revisor-traducao`).

**Fluxo:**
1. A tag existe na base: vai direto para a página do jogador.
2. A tag não está na base: aparece um aviso dizendo que ela ainda não está no Data Royale e perguntando se a pessoa quer cadastrá-la.
3. Depois do cadastro: mensagem de sucesso dizendo que o histórico começa a contar a partir de agora.

**Ajustes de texto, porque a validação é feita depois (`clash-royale-ingestion#18`):** a página não consegue saber se a tag existe no jogo, só se ela está na base. Por isso o aviso diz "esta tag ainda não está no Data Royale" (e não "o jogador não existe"), e a confirmação diz que o **pedido foi registrado** e que o histórico começa a contar a partir da primeira coleta, que só acontece se a tag for válida. Uma tag inválida aparece depois como "inválida" na tela do jogador.

## 004. Exportação do histórico: CSV do bucket e JSON em JavaScript (2026-12-01)

A aba Exportar da página do jogador entrega dois arquivos por jogador. O **CSV é o próprio arquivo do bucket**, byte a byte (conferido: o baixado é idêntico ao servido). O **JSON é gerado no navegador** a partir das linhas, com tipos (números, booleanos, `null` para vazio e vetores nas colunas de lista, como `deck_ids` e `princess_towers_hp`); o JSON do DuckDB-WASM exige baixar uma extensão (decisão 002). Nomes: `data-royale-<TAG>.csv` e `.json`; horários em UTC (a tela mostra o fuso do aparelho, decisão 005). O que vai nos arquivos é o que estiver no CSV público; a decisão sobre nome e tag de adversários está na `clash-royale-ingestion#29`.

## 005. Horários na tela no fuso do aparelho (2026-12-01, usuário, issue #27)

O CSV guarda os horários em UTC e as exportações continuam em UTC. **Na tela** (tabela de batalhas, período do Resumo, eixo e texto alternativo do gráfico) datas e horários usam o fuso do aparelho. A aba Batalhas informa a diferença para o UTC (por exemplo, GMT-3); com horário de verão nas batalhas listadas, aparecem as duas.

## 006. Sem variação de troféus nas batalhas ranqueadas (2026-12-01, usuário, issue #29)

Nas batalhas ranqueadas (`type = pathOfLegend`) o jogo mostra só vitória ou derrota, mas o `battlelog` pode trazer `trophyChange` preenchido, sem `startingTrophies` (visto numa única batalha; provavelmente um erro do jogo ou da API, **não confirmado**). A tela deixa a variação em branco. O CSV e as exportações mantêm o dado como veio.

## 007. Duelo competitivo fora do gráfico de troféus (2026-12-13, usuário)

Nas batalhas `type = competitiveDuel` o CSV traz `starting_trophies` igual a 1 (ou vazio), que não é contagem de troféus. O gráfico plotava esse 1 e a linha despencava a zero nas batalhas mais recentes, e o indicador de troféus podia mostrar o mesmo valor. A tela agora trata troféus e variação dessas batalhas como ausentes; elas continuam nas demais análises e nas exportações, que mantêm o dado como veio.
