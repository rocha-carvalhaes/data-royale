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

**Validação** (Chromium, tela de celular, nos dois motores do DuckDB-WASM):
- Build e checagem de tipos passam.
- Com `?smoke=1`: SQL executa, o Plot gera um SVG, um **Parquet é gerado e lido de volta** (5 linhas, soma 10), um **CSV é lido** (soma 8) e **exportado** (cabeçalho e 2 linhas), sem erros.
- A página normal não baixa os motores do DuckDB.
- No site publicado no GitHub Pages (2026-11-30), SQL e gráfico passaram, com o `.wasm` servido como `application/wasm`. A parte de Parquet e CSV foi validada só localmente; falta repetir no site publicado depois do próximo deploy.

**Riscos e consequências**
- **Peso do DuckDB-WASM:** cada motor tem de 36 a 41 MB (cerca de 8 a 9 MB comprimidos). Carregar só sob demanda, nas telas que consultam dados. O `dist/` inclui dois motores (compatibilidade e desempenho), cerca de 77 MB no total, o que cabe nos limites de arquivo do GitHub Pages.
- **Banda do GitHub Pages:** o GitHub Pages tem limite suave de uso mensal (confirmar o valor atual). Se o tráfego crescer, servir os motores por uma CDN pública; o DuckDB-WASM suporta isso.
- **Roteamento:** sem framework, as telas por jogador precisam de roteamento simples feito à mão (por exemplo, por parâmetro de URL).
- **Base de caminhos:** `/data-royale/`. Com domínio próprio, trocar para `/` em `vite.config.ts`.
- **Parquet depende de uma extensão baixada em tempo de execução.** Na primeira vez que lê ou grava Parquet, o DuckDB-WASM busca `parquet.duckdb_extension.wasm` em `extensions.duckdb.org`. Se esse host estiver inacessível, o Parquet falha: nos testes com o host bloqueado apareceram `NetworkError` e `RuntimeError: function signature mismatch`, e as mesmas operações passaram assim que o host foi liberado. Isso cria uma dependência de um serviço externo e um acesso de cada visitante a ele. Saídas, a decidir na issue de exportação (`clash-royale-ingestion#23`): hospedar a extensão junto do site e apontar o `custom_extension_repository`, ou oferecer só CSV e JSON na exportação. CSV não depende dessa extensão.
- **Versão de desenvolvimento fixada:** o npm marca `1.33.1-dev57.0` como `latest` do DuckDB-WASM, e a última versão estável é a `1.32.0`. A stack está fixada na `dev57`; avaliar fixar a estável antes do lançamento (não testada).
- **Não testado:** leitura de Parquet por HTTP direto de um bucket (exige CORS e suporte a requisições por faixa de bytes).
