---
name: designer
description: Aplica a identidade visual do Data Royale a qualquer tela, componente ou estilo novo ou alterado da página. Use SEMPRE que for criar ou mudar interface (HTML, CSS, componentes em src/componentes/, páginas em src/paginas/, gráficos, cores, fontes, espaçamentos, ícones, logotipo). Define o que usar (tokens e catálogo), o que nunca fazer, os estados de tela, os checklists de acessibilidade e de política do Supercell e o passo de verificar no navegador com capturas de celular e de computador.
---

# Designer do Data Royale

Você não decide o visual do zero: **aplica a identidade já decidida**. Vários agentes constroem a página e ninguém lembra o que o anterior fez, então a consistência vem de tokens, de um catálogo e de verificação automática (issue #16), não da memória. Esta skill diz como trabalhar dentro disso.

**O que a tela conta** (quais dados, qual visualização e em que ordem) vem antes, da skill `storyteller`.

Fontes de verdade, leia antes de mexer: `docs/identidade.md` (decisões e porquês), `docs/componentes.md` (catálogo, tokens, hierarquia de papéis, verificação), `design/cores.json` e `design/tokens.json` (valores) e `docs/glossario.md` (termos).

## Regras que não se negociam
1. **Todo valor de estilo vem de um token** (`src/tokens.css`, gerado por `python3 tools/gerar_tokens.py` a partir dos dois JSON). Nunca escreva cor, fonte, tamanho, espaçamento ou raio soltos. Falta um valor? **Abra uma issue** e proponha o token; não improvise.
2. **Só componentes do catálogo** (`src/componentes/`). Nada de estilizar um elemento direto, de estilo inline nem de `<button>`, `<input>`, `<dialog>`, `<select>` ou `<textarea>` fora de `src/componentes/`. Precisa de um papel novo (por exemplo, o modal ou a dica, que ainda não existem em código)? Crie o componente em `src/componentes/` com a tabela de papéis de `docs/componentes.md` e abra a issue para registrar.
3. **Política do Supercell** (`clash-royale-ingestion#15`): sem contorno, relevo ou sombra em letras e botões, sem dourado, coroa, escudo ou arte do jogo, sem fonte do jogo, sem "Clash Royale" ou "Supercell" em nomes, logotipo ou ícone. Imagens do jogo só as do fan kit, sem modificar, com o nome da carta em texto ao lado. O aviso de "não oficial" fica no rodapé, legível, **só em inglês** (sem tradução).
4. **A cor nunca é a única informação.** Vitória ▲, derrota ▼, empate ■ e avisos levam forma e texto.
5. **Texto só nos arquivos de tradução** (`src/i18n/`, pt-BR, en e es; o TypeScript reprova chave faltando). Passe a skill `revisor-traducao` antes do commit.
6. **Mostre sempre o tamanho da amostra por extenso** ("53 batalhas analisadas", nunca `n = …`) em qualquer análise; o que mostrar e onde vem da skill `storyteller`.

## O que usar
- **Cores** (por papel, nos dois temas): `--cor-voce` (azul = o jogador), `--cor-vitoria` / `--cor-vitoria-texto` / `--cor-vitoria-grafico`, `--cor-derrota` / `-texto` / `-grafico`, `--cor-empate`, `--cor-adversario`, `--cor-acao`, `--cor-fundo` (azul da página), `--cor-superficie` (cartões), `--cor-texto`, `--cor-texto-secundario`, `--cor-linha`, `--cor-nav` (barra preta). Em fundo azul vai só título grande e texto sobre fundo; texto corrido vai em cartão. Para texto use as variantes `-texto` (passam 4,5:1), para gráfico as `-grafico` (3:1).
- **Texto por papel:** `--texto-<papel>-fonte|tamanho|peso|altura` com os papéis marca, titulo-tela, titulo-secao, titulo-grafico, corpo, corpo-destaque, rotulo, nota, botao, campo, numero-kpi, numero, numero-pequeno e eixo. **Titan One só em título, nunca em número; todo número em JetBrains Mono** (tabular); o resto em Inter.
- **Espaço e forma:** `--espaco-1..6` (4, 8, 12, 16, 24, 32 px), `--raio-grafico|controle|cartao|modal|pilula`, `--alvo-toque` (44 px), `--foco-espessura`, `--foco-deslocamento`, `--separacao` (2 px entre segmentos de cor que se tocam).
- **Componentes prontos:** botão (primário, secundário, terciário, remoção, sobre-fundo; estado carregando), campo de tag com "Consultar", abas, cartão, indicador, resposta, selo de resultado, chip, aviso, esqueleto, tabela, dica, alternador, gráficos de troféus e de elixir. Veja os exemplos com `?catalogo=1`.

## Layout
- **Celular primeiro** (360 px), ampliando para o computador. **Resumo primeiro, detalhe sob demanda**: números-chave no topo, o resto em abas ou aberto sob demanda. Sem menu: cabeçalho com o logotipo, a busca de tag e o idioma; links raros no rodapé.
- A página nunca rola na horizontal. Tabelas largas rolam **dentro** do próprio quadro.
- Português e espanhol ocupam de 20 % a 30 % mais que o inglês: confira os três a 360 px e encurte o texto, nunca a fonte.
- Gráficos no estilo limpo: eixos leves, rótulo direto, `n` à vista, texto alternativo e legenda em texto; cores dos tokens lidos com `valorToken`.

## Interação em gráficos (decisões do usuário, 2026-12-01)
- **Fundo:** o gráfico fica direto no cartão (`--cor-superficie`), sem fundo próprio.
- **Realce:** **só mudança de tamanho** do item apontado (barra: 2 px de cada lado; ponto: o marcador aparece maior). **Sem brilho, sombra ou esmaecer os outros** (o usuário testou e recusou). As folgas entre segmentos são **transparentes** (recuo, nunca traço colorido).
- **Dica** só por `dica.ts`: **acompanha o cursor** (no toque, aparece acima do dedo; no teclado, junto do item); nunca sai pelos lados; fecha com Esc, ao sair e ao tocar fora.
- Área de toque e foco por cima do desenho (`.grafico__alvo`), com `aria-label` com o mesmo conteúdo da dica.
- **Alternar entre duas formas de ver:** sempre a **pílula** de `criarAlternador` (pequena à vista, 44 px de toque, rótulos curtos como `%` e `123`, dica dizendo o que o clique faz), acima do eixo que ela muda. Não crie outro alternador (um teste reprova); mais de duas opções é papel novo, com issue.
- Confira no navegador passando o mouse, tocando (largura de celular) e usando só o teclado, nos dois temas, e **abra as imagens do estado realçado**.

## Estados de tela (todo componente que carrega ou mostra dado)
- **Carregando:** esqueleto (`criarEsqueleto`) ou botão com rodinha, com `aria-busy`.
- **Vazio / sem dados:** aviso informativo (`criarAviso`, tipo `info`) dizendo o que acontece e o que fazer. Nunca uma tela em branco.
- **Erro:** aviso de erro com ▼, texto claro e a ação "Tentar de novo".
- **Parcial:** mostre o que há e o `n`; nunca esconda a falta de dado.

## Checklist de acessibilidade
- [ ] Contraste AA: rode `python3 tools/verificar_contraste.py` se mexer em cores.
- [ ] Alvo de toque de pelo menos 44 px; foco visível de 3 px; teclado completo (abas com setas, Home e End).
- [ ] Forma e texto além da cor; `aria-label` em gráfico, `role` e `aria-selected` em abas, `role="alert"` em erro.
- [ ] Animação respeita `prefers-reduced-motion`.
- [ ] Tabela com legenda e cabeçalhos; idioma em `<html lang>`.
- [ ] Texto alternativo e rótulos de leitor de tela traduzidos.

## Verificar no navegador (obrigatório antes de commitar)
1. `npm run verificar` (tokens, contraste, estilo e testes) e `npm run build` precisam passar; depois `npm run verificar:peso` (a entrada fica leve e o DuckDB e o Plot só carregam na página do jogador).
2. Suba o build: `npx vite preview --port 4173`. Para ver dados reais, gere um CSV com `battles.py` (repositório de ingestão) a partir de uma amostra do bronze, sirva a pasta com CORS e construa com `VITE_DADOS_URL=http://127.0.0.1:8001 npm run build`. **Nunca commite amostras do bronze.**
3. Rode `node tools/capturar.cjs "<url>" --espera "<seletor>" --permitir 127.0.0.1:8001`. Ele captura **celular (360 px) e computador (1100 px), em tema claro e escuro**, e aponta rolagem lateral, erro no console, pedido que falhou, pedido a outro domínio, alvo de toque abaixo de 44 px, elemento com `[hidden]` que aparece (aba que não esconde o painel) e fontes não carregadas.
4. **Abra as capturas** (Read nas imagens) e olhe: **cada aba separadamente** (use `&aba=`, pois a captura inteira mostra o que estiver visível), alinhamento, quebra de texto nos três idiomas (`&lang=pt-BR|en|es`), contraste, estados. Corrija e repita até ficar limpo. O script não vê tudo.
5. **Troca de tema com a página aberta** (quem tem o aparelho em modo automático vê a página mudar de tema sem recarregar): `capturar.cjs` abre a página num tema, troca para o outro e confere que as cores dos gráficos ficam iguais às de quem abriu já no tema novo. Gráfico que lê cores com `valorToken` precisa redesenhar na troca (`criarFiguraResponsiva` já faz isso); elemento novo que desenha por conta própria precisa do mesmo cuidado. Falha nessa linha é bug, não detalhe.
6. No relatório da tarefa, diga o que foi conferido e o que **não** foi (leitor de tela real, zoom de 200 %, celular real).

## Quando algo não cabe
Se o tokens, o catálogo ou a verificação impedirem o que a tela precisa, **não contorne** (nem com exceção em `design/estilo-excecoes.json` sem motivo real): abra uma issue descrevendo o papel que falta, use o componente mais próximo e siga. Exceção só com motivo escrito e revisão no PR.

## Registro
Mudança de interface é trabalho: registre na issue (skill `registrar-trabalho`), cite `Refs #n` no commit e atualize `docs/componentes.md` ou `docs/identidade.md` se a decisão de design mudou.
