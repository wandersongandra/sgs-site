# SGS Segurança — site

Site institucional multipágina do SGS Segurança (Astro 7, GSAP, Lenis). A Home preserva o redesign "Misto" de dez/2026; o catálogo de módulos e as páginas legais usam a mesma fundação visual. Documentação em `docs/` (DESIGN, MOTION, SEO-GEO, SECURITY, QA). O conteúdo e a base azul `#1D5B8D` seguem a identidade já aprovada. `npm run build` gera `dist/` para Cloudflare Pages, com `_headers`, `robots.txt` e `sitemap.xml`.

Rotas públicas indexáveis no lançamento: `/`, `/modulos/`, `/privacidade/` e `/termos/`. A rota `/404.html` é sempre `noindex` e não recebe canonical. O padrão de URL é diretório com trailing slash; links de seções vindos de páginas internas usam `/#secao`.

Por padrão o build sai **noindex**. Para indexar no lançamento:

```bash
PUBLIC_INDEXABLE=true npm run build
```

A página 404 continua noindex. Não há `.env` neste projeto.

## Desenvolvimento

```bash
npm ci
npm run dev -- --host 127.0.0.1 --port 43117
npm run build
npm run test:static
node scripts/serve-headers.mjs 4331
QA_BASE=http://127.0.0.1:4331/ QA_OUT=shots npm run test:e2e
```

Checks locais:

```bash
npm audit --audit-level=moderate
npm run lint:syntax
npm run typecheck
npm run test:static
npm run test:indexing:noindex
PUBLIC_INDEXABLE=true CF_PAGES=1 CF_PAGES_BRANCH=main npm run build
npm run test:indexing:index
```

## Motion

Na Home (`/`), a navegação entre seções usa âncoras com foco e indicador da seção atual. As páginas internas preservam o menu, breadcrumbs e links de retorno. Sem preloader bloqueante, sem cursor artificial, sem scroll sequestrado e sem pinning. `prefers-reduced-motion` deixa o conteúdo estático e não liga o Lenis.

Detalhe em `NOTA-TECNICA.md`.

## Cloudflare Pages

O build usa a raiz do repositório. No conector, deixe o diretório raiz vazio.

| Campo | Valor |
| --- | --- |
| Branch de produção | `main` |
| Comando de build | `npm run build` |
| Diretório de saída | `dist` |
| Node.js | `22.23.4` |

A versão está em `.node-version`. O build image v3 do Pages não lê `engines` do `package.json`; o arquivo é o que o build usa. `package.json` continua com `engines.node` `>=22`. Se `NODE_VERSION` for definida no projeto, ela substitui o arquivo — use `22.23.4` ou deixe sem definir.

Deixe `PUBLIC_INDEXABLE` sem definir em previews. Assim o build permanece noindex (`X-Robots-Tag`, meta robots e `robots.txt` com `Disallow: /`). Mesmo que a variável de produção seja herdada por um preview, o build verifica `CF_PAGES_BRANCH` e mantém a prévia noindex quando a branch não é `main`. Para o lançamento, configure `PUBLIC_INDEXABLE=true` somente no ambiente de produção da branch `main` e valide a saída com `npm run test:indexing:index`. A página 404 continua noindex mesmo com a variável ligada. Não há `_redirects`. Um fallback `/* /index.html 200` faria a rota inexistente responder 200.
