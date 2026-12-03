# Data Royale

**Your Clash Royale battle history, in charts that answer questions.**
*Seu histórico de batalhas do Clash Royale, em gráficos que respondem perguntas.*

[English](#english) · [Português](#português)

[![Verificar](https://github.com/rocha-carvalhaes/data-royale/actions/workflows/verificar.yml/badge.svg)](https://github.com/rocha-carvalhaes/data-royale/actions/workflows/verificar.yml)
[![Publicar](https://github.com/rocha-carvalhaes/data-royale/actions/workflows/pages.yml/badge.svg)](https://github.com/rocha-carvalhaes/data-royale/actions/workflows/pages.yml)

> **Live and working.** [The page](https://rocha-carvalhaes.github.io/data-royale/) is public. Data is refreshed **within 1 hour** for active players, and **anyone can ask for their tag to be kept**: look it up, tap "Keep my history", and the history shows up in about an hour.
> *No ar e funcionando. A página é pública, os dados se atualizam em até 1 hora e qualquer pessoa pode pedir para guardarmos a sua tag.*

![Player page: summary, trophies over time and tabs](docs/img/resumo-desktop-en.png)

> The data in the images is **synthetic** (`tools/gerar_csv_exemplo.py`). No real player appears in this README.
> *Os dados das imagens são **sintéticos**. Nenhum jogador real aparece neste README.*

---

## English

### What it is
- A **public, static** page (GitHub Pages) that shows a player's battle history.
- **Battles only.** No clans, tournaments, badges or seasons.
- The game API returns only the last ~30 battles. Data Royale **keeps the rest** and shows the full history.
- Mobile first, light and dark themes, in **Portuguese, English and Spanish**.
- **Fresh data:** a line under the title says when it was last updated ("Updated 12 minutes ago").
- **Join by yourself:** a tag with no data gets an invitation to start keeping it (captcha, then a queue; no account). A discreet **FAQ** in the footer explains how it works and how to ask for removal.

### What you see

| Tab | Answers |
|---|---|
| **Summary** | How am I doing? Wins, losses, win rate and trophies over time. |
| **Battles** | What happened in the latest matches? Hover (or tap) a row to see both decks and the elixir leaked. |
| **Analysis** | Six questions, one chart each (table below). |
| **Export** | How do I take my data? CSV and JSON. |

![Three phone screens: summary (light), analysis (dark) and battles (light)](docs/img/celular-montagem-en.png)

**The analyses**

| Question | Visual |
|---|---|
| Does leaking elixir hurt me? | 100% bars per 1-elixir range, with a `%` / `123` pill |
| Does the opponent's elixir leak help me? | Same chart, opponent's side |
| Who leaked more elixir: me or the opponent? | Three bars: me, similar, opponent |
| Which opponent cards trouble me most? | Horizontal bars, from lowest win rate to highest |
| Are my losses close? | Score matrix (0 to 3 crowns) |
| What is the best time of day for me to win? | Four periods of the day, in the device's time zone |

Every answer sentence is **computed from the player's data**, with the sample size in view, a small-sample warning and a reminder that association is not causation.

Also: player name, a **star to pin** players, a recent-tags list (kept only on your device) and a search for another tag in the top bar.

![Battles tab with a match's detail: cards from each side and elixir leaked](docs/img/batalhas-desktop-en.png)

### How it works

```mermaid
flowchart LR
  A[Game API] -->|VM collects| B[(bronze in GCS)]
  B -->|publishes| C[(public bucket<br/>CSV and JSON per player)]
  C -->|page reads| D[Page on GitHub Pages]
  D --> E[DuckDB-WASM queries the CSV in the browser]
  E --> F[Observable Plot draws]
```

- **The page never calls the game API.** The key is tied to one IP and cannot ship to a browser.
- Data comes from public files: `jogador/<TAG>.csv` (battles) and `jogador/<TAG>.json` (name). Collecting and publishing them is the job of [`clash-royale-ingestion`](https://github.com/rocha-carvalhaes/clash-royale-ingestion).
- **Opponents are pseudonymized**: no opponent name or tag appears in the files.
- DuckDB-WASM weighs ~40 MB and loads only on the player page; the page entry stays under 20 KB of JavaScript.

### Running
```bash
npm ci
npm run dev           # local server
npm run build         # types + build into dist/
npm run verificar     # tokens, contrast, style and tests (same as CI)
```

**With sample data, touching nobody's data:**
```bash
python3 tools/gerar_csv_exemplo.py /tmp/example        # synthetic CSV, tag P0Y8L2C
# serve /tmp/example with the header Access-Control-Allow-Origin: * (for example, python3 -m http.server), then:
VITE_DADOS_URL=http://127.0.0.1:8001 npm run build && npx vite preview --port 4173
# open http://127.0.0.1:4173/data-royale/?jogador=P0Y8L2C
```
More details (real data, screenshots, browser checks) in [`docs/retomada.md`](docs/retomada.md) (in Portuguese).

> `?lang=pt-BR|en|es` forces the language and `?aba=analises` opens a tab.

### What keeps it consistent
Several AI agents build this page and none remembers what the previous one did. So consistency comes from **automated checks**, not from instructions:

| Check | What it rejects |
|---|---|
| Tokens | CSS generated outside `design/*.json` |
| Contrast | A color pair under 4.5:1 (text) or 3:1 (charts), and color-blindness confusion |
| Style | Color, font, size, spacing or shadow outside the tokens; `<button>` outside `src/componentes/` |
| Tests | Analysis logic, tags, recent tags, cell contrast |
| Weight | Entry above 20 KB of JS or 15 KB of CSS |
| Capture | Sideways scroll, console errors, small touch targets and **chart colors when the theme changes** |

Work follows an order: **`storyteller`** (what the screen says) → **`designer`** (how it looks) → **`revisor-traducao`** (the three languages). Skills live in [`.claude/skills/`](.claude/skills).

### Layout
```
src/
  componentes/   button, card, table, tooltip, charts, bar, language selector…
  dados/         DuckDB queries and analysis rules (with tests)
  paginas/       home and player page
  i18n/          texts in pt-BR, en and es
design/          cores.json and tokens.json (single source of the look)
docs/            stories, identity, components, decisions, glossary
tools/           checks and generators
```

### Where we are

- [x] Player page with summary, battles, six analyses and export
- [x] Portuguese, English and Spanish; light and dark themes
- [x] Name, pin star and recent tags
- [ ] **Always-fresh data:** adaptive collection, "updated at" and gap warnings ([#51](https://github.com/rocha-carvalhaes/data-royale/issues/51))
- [ ] **Request a new tag from the page** ([#12](https://github.com/rocha-carvalhaes/data-royale/issues/12))
- [ ] Card combos ([#37](https://github.com/rocha-carvalhaes/data-royale/issues/37))
- [ ] Card images (Supercell fan kit)

Work lives in the [issues](https://github.com/rocha-carvalhaes/data-royale/issues). Decisions and project history are in `docs/` and `CLAUDE.md` (Portuguese).

### Project repositories

| Repository | Role |
|---|---|
| **`data-royale`** (this one) | The page |
| [`clash-royale-ingestion`](https://github.com/rocha-carvalhaes/clash-royale-ingestion) | Collection, file publishing, costs and monitoring |
| `data-royale-warehouse` | dbt warehouse (not created yet) |


---

## Português

![Página do jogador: resumo, troféus no tempo e abas](docs/img/resumo-desktop-pt.png)

### O que é
- Uma página **pública e estática** (GitHub Pages) que mostra o histórico de batalhas de um jogador.
- **Só batalhas.** Sem clãs, torneios, badges ou temporadas.
- A API do jogo só devolve as últimas ~30 batalhas. O Data Royale **guarda o resto** e mostra o histórico inteiro.
- Celular primeiro, tema claro e escuro, em **português, inglês e espanhol**.
- **Dado atual:** uma linha sob o título diz quando foi a última atualização ("Atualizado há 12 minutos").
- **Entre sozinho:** uma tag sem dados recebe o convite para começarmos a guardá-la (captcha e uma fila; sem conta). Uma **FAQ** discreta no rodapé explica como funciona e como pedir a remoção.

### O que você vê

| Aba | Responde |
|---|---|
| **Resumo** | Como estou indo? Vitórias, derrotas, taxa e troféus no tempo. |
| **Batalhas** | O que aconteceu nas últimas partidas? Passe o mouse (ou toque) numa linha para ver as cartas dos dois lados e o elixir vazado. |
| **Análises** | Seis perguntas, uma por gráfico (tabela abaixo). |
| **Exportar** | Como levo meus dados? CSV e JSON. |

![Três telas no celular: resumo (claro), análises (escuro) e batalhas (claro)](docs/img/celular-montagem-pt.png)

**As análises**

| Pergunta | Visual |
|---|---|
| Vazar elixir me atrapalha? | Barras de 100% por faixa de 1 elixir, com a pílula `%` / `123` |
| O vazamento de elixir do adversário me ajuda? | O mesmo gráfico, do lado do adversário |
| Quem vazou mais elixir: eu ou o adversário? | Três barras: eu, parecido, adversário |
| Quais cartas do adversário mais me atrapalham? | Barras deitadas, da menor taxa de vitórias para a maior |
| Minhas derrotas são apertadas? | Matriz de placares (0 a 3 coroas) |
| Qual é o melhor horário para vencer? | Quatro períodos do dia, no fuso do aparelho |

Toda frase de resposta é **calculada dos dados do jogador**, com o tamanho da amostra à vista, aviso de amostra pequena e a lembrança de que associação não é causa.

Também tem: nome do jogador, **estrela para fixar** jogadores, lista de tags recentes (guardada só no seu aparelho) e busca de outra tag na barra de cima.

![Aba Batalhas com o detalhe de uma partida: cartas de cada lado e elixir vazado](docs/img/batalhas-desktop-pt.png)

### Como funciona

```mermaid
flowchart LR
  A[API do jogo] -->|VM coleta| B[(bronze no GCS)]
  B -->|publica| C[(bucket público<br/>CSV e JSON por jogador)]
  C -->|a página lê| D[Página no GitHub Pages]
  D --> E[DuckDB-WASM consulta o CSV no navegador]
  E --> F[Observable Plot desenha]
```

- **A página nunca chama a API do jogo.** A chave é presa a um IP e não pode ir para o navegador.
- Os dados vêm de arquivos públicos: `jogador/<TAG>.csv` (batalhas) e `jogador/<TAG>.json` (nome). Quem coleta e publica é o repositório [`clash-royale-ingestion`](https://github.com/rocha-carvalhaes/clash-royale-ingestion).
- **Adversários são pseudonimizados**: não há nome nem tag deles nos arquivos.
- O DuckDB-WASM pesa ~40 MB e só carrega na página do jogador; a entrada da página fica abaixo de 20 KB de JavaScript.

### Rodando
```bash
npm ci
npm run dev           # servidor local
npm run build         # tipos + build em dist/
npm run verificar     # tokens, contraste, estilo e testes (o mesmo da CI)
```

**Com dados de exemplo, sem tocar em dados de ninguém:**
```bash
python3 tools/gerar_csv_exemplo.py /tmp/exemplo        # CSV sintético, tag P0Y8L2C
# sirva /tmp/exemplo com o cabeçalho Access-Control-Allow-Origin: * (por exemplo, python3 -m http.server) e:
VITE_DADOS_URL=http://127.0.0.1:8001 npm run build && npx vite preview --port 4173
# abra http://127.0.0.1:4173/data-royale/?jogador=P0Y8L2C
```
Mais detalhes (dados reais, capturas, conferência no navegador) em [`docs/retomada.md`](docs/retomada.md).

> `?lang=pt-BR|en|es` força o idioma e `?aba=analises` abre uma aba.

### O que garante a consistência
Vários agentes de IA constroem esta página e nenhum lembra do que o anterior fez. Por isso a consistência vem de **verificação automática**, não de instrução:

| Verificação | O que reprova |
|---|---|
| Tokens | CSS gerado fora de `design/*.json` |
| Contraste | Par de cores abaixo de 4,5:1 (texto) ou 3:1 (gráfico), e confusão de daltonismo |
| Estilo | Cor, fonte, tamanho, espaçamento ou sombra fora dos tokens; `<button>` fora de `src/componentes/` |
| Testes | Lógica das análises, tags, tags recentes, contraste das células |
| Peso | Entrada acima de 20 KB de JS ou 15 KB de CSS |
| Captura | Rolagem lateral, erro no console, alvo de toque pequeno e **cores dos gráficos ao trocar de tema** |

O trabalho segue uma ordem: **`storyteller`** (o que a tela conta) → **`designer`** (como parece) → **`revisor-traducao`** (os três idiomas). As skills ficam em [`.claude/skills/`](.claude/skills).

### Estrutura
```
src/
  componentes/   botão, cartão, tabela, dica, gráficos, barra, seletor de idioma…
  dados/         consultas no DuckDB e regras das análises (com testes)
  paginas/       início e página do jogador
  i18n/          textos em pt-BR, en e es
design/          cores.json e tokens.json (fonte única do visual)
docs/            historias, identidade, componentes, decisões, glossário
tools/           verificações e geradores
```

### Onde estamos

- [x] Página do jogador com resumo, batalhas, seis análises e exportação
- [x] Português, inglês e espanhol; tema claro e escuro
- [x] Nome, estrela de fixar e tags recentes
- [ ] **Dados sempre atuais:** coleta adaptativa, "atualizado em" e aviso de lacunas ([#51](https://github.com/rocha-carvalhaes/data-royale/issues/51))
- [ ] **Pedir uma tag nova pela página** ([#12](https://github.com/rocha-carvalhaes/data-royale/issues/12))
- [ ] Combos de cartas ([#37](https://github.com/rocha-carvalhaes/data-royale/issues/37))
- [ ] Imagens das cartas (fan kit do Supercell)

O trabalho vive nas [issues](https://github.com/rocha-carvalhaes/data-royale/issues). O quadro de issues e o histórico de decisões estão em `docs/` e no `CLAUDE.md`.

### Repositórios do projeto

| Repositório | Papel |
|---|---|
| **`data-royale`** (este) | A página |
| [`clash-royale-ingestion`](https://github.com/rocha-carvalhaes/clash-royale-ingestion) | Coleta, publicação dos arquivos, custos e monitoramento |
| `data-royale-warehouse` | Warehouse com dbt (ainda não criado) |


---

> This material is unofficial and is not endorsed by Supercell. For more information see Supercell's Fan Content Policy: www.supercell.com/fan-content-policy.
