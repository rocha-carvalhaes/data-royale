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

**Validação:** build e checagem de tipos passam. Com `?smoke=1`, o DuckDB-WASM executa SQL no navegador e o Plot gera um SVG, sem erros, em Chromium com tela de celular. A página normal não baixa os motores do DuckDB.

**Riscos e consequências**
- **Peso do DuckDB-WASM:** cada motor tem de 36 a 41 MB (cerca de 8 a 9 MB comprimidos). Carregar só sob demanda, nas telas que consultam dados. O `dist/` inclui dois motores (compatibilidade e desempenho), cerca de 77 MB no total, o que cabe nos limites de arquivo do GitHub Pages.
- **Banda do GitHub Pages:** o GitHub Pages tem limite suave de uso mensal (confirmar o valor atual). Se o tráfego crescer, servir os motores por uma CDN pública; o DuckDB-WASM suporta isso.
- **Roteamento:** sem framework, as telas por jogador precisam de roteamento simples feito à mão (por exemplo, por parâmetro de URL).
- **Base de caminhos:** `/data-royale/`. Com domínio próprio, trocar para `/` em `vite.config.ts`.
