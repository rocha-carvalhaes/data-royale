# Data Royale

Análise de batalhas de Clash Royale, com exportação do histórico e cadastro de jogadores. Publicado no GitHub Pages.

> This material is unofficial and is not endorsed by Supercell. For more information see Supercell's Fan Content Policy: www.supercell.com/fan-content-policy.

## Estado

Em construção: por enquanto o repositório tem o kit de trabalho e o esqueleto da página (Vite, TypeScript, DuckDB-WASM e Observable Plot; ver `docs/decisoes.md`). O plano da página está em [data-royale#3](https://github.com/rocha-carvalhaes/data-royale/issues/3) e a iniciativa maior em [clash-royale-ingestion#14](https://github.com/rocha-carvalhaes/clash-royale-ingestion/issues/14).

## Desenvolvimento

```bash
npm ci
npm run dev        # servidor local
npm run build      # checa os tipos e gera dist/
```

## Repositórios do projeto

- [`clash-royale-ingestion`](https://github.com/rocha-carvalhaes/clash-royale-ingestion): ingestão dos dados.
- `data-royale-warehouse`: warehouse com dbt (ainda não criado).
- `data-royale` (este): a página.
