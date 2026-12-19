# Relatório de QA — SGS Segurança (Onda 1)

## Build e Segurança
- **Branch isolada:** `feat/wave2-module-detail-pages` (Onda 1 já integrada na `main`; Onda 2 permanece em PR separado)
- **Framework:** Astro 7.5.2
- **Typecheck:** `npm run typecheck` — **0 erros, 0 avisos, 0 hints**
- **Dependências:** npm audit --audit-level=moderate — **0 vulnerabilidades**
- **Static QA:** `npm run test:static` — 11 rotas públicas, 22 módulos, 7 páginas de detalhe, headers, sitemap, links e gate anti-conteúdo raso verificados
- **Indexação:** `npm run test:indexing:noindex` e `npm run test:indexing:index` — passaram

## QA de navegador
- **Acessibilidade (@axe-core/playwright):** gate configurado para WCAG 2A/2AA em desktop, mobile e menu aberto; resultado definitivo depende da execução do job `browser`.
- **Rede, Console e Layout:** gate configurado para erros de console/pageerror, requisições falhas e overflow horizontal nas onze rotas; resultado definitivo depende do job `browser`.
- **Interações cobertas no CI:** 11 rotas públicas em desktop/mobile, menu mobile com foco/Escape, abas por teclado, âncoras cross-page, deep link de módulo, no-JS, reduced motion, overflow, console/rede e axe.

## Onda 2 — páginas de detalhe

- Rotas geradas apenas para os sete módulos com `publishPage: true`: APR, PT, Checklists, Não conformidades, Treinamentos, Acervo e RDO.
- Cada detalhe exige visão geral, público, entregáveis, fluxo, FAQ com três perguntas e CTA.
- `scripts/module-quality.mjs` roda no hook `astro:build:done` e em `qa-static`: mínimo de 400 palavras no corpo, seções obrigatórias, placeholders proibidos, similaridade de shingles limitada a 0,5 e comparação com o resumo do hub.
- `npm run test:antithin-negative` demonstra a rejeição de uma fixture curta; a falha é esperada dentro do teste e o comando termina com sucesso.
- `npm run test:parity` compara a Home com a `main`; a seção `#modulos` permanece igual após a allowlist e o link do catálogo já existente é preservado.
- O sitemap e os gates de indexação derivam as onze rotas públicas diretamente do catálogo.
- **Execução local nesta revisão:** bloqueada porque o Chromium do Playwright não estava disponível no ambiente; a instalação CDN retornou HTTP 403. O job `browser` do CI instala Chromium, usa cache e publica artefatos em caso de falha.
- **Cabeçalhos e SEO:** `X-Robots-Tag`, CSP estrita com hash, canonical por rota, sitemap com 11 URLs e JSON-LD condicional ao build indexável.

## Verificação read-only do deploy

O script `scripts/verify-deploy.mjs` mede o edge com apenas `GET`, seguindo redirects manualmente e sem credenciais. As rotas esperadas são derivadas de `src/data/modules.ts`; o script cobre status direto, 404 customizada, headers de segurança, cache, indexação, canonical, JSON-LD, `robots.txt`, sitemap, links do hub e as variantes de host.

### Antes do merge — preview

Depois que o Pages disponibilizar o preview da branch, execute com a URL real (não substitua por um nome presumido):

```bash
npm run verify:deploy -- \
  --base https://<preview-real>.pages.dev \
  --mode preview \
  --preview https://<preview-real>.pages.dev \
  --strict
```

O preview deve responder `noindex, nofollow`, `Disallow: /`, sem canonical e sem JSON-LD. Se o nome do projeto ou a URL não forem conhecidos, a checagem pages.dev fica explicitamente `NÃO EXECUTADO` e requer confirmação humana.

### Depois do merge — produção

Confirme no Cloudflare Pages que `PUBLIC_INDEXABLE=true` está definido no ambiente de produção e rode:

```bash
npm run verify:deploy -- \
  --base https://sgsseguranca.com.br \
  --mode production \
  --pages-dev https://<projeto-real>.pages.dev \
  --preview https://<preview-real>.pages.dev \
  --strict
```

Para gerar um JSON puro localmente, use `npm --silent run verify:deploy -- ... --json` (ou `node scripts/verify-deploy.mjs ... --json`). O workflow manual `.github/workflows/verify-deploy.yml` executa a mesma verificação diretamente com `--json --strict`, publica o relatório como artifact e não é acionado por `pull_request`.

Exit codes: `0` sem FAIL, `1` com FAIL (ou WARN promovido por `--strict`) e `2` para erro de uso/configuração. O script não altera o site, não desativa TLS e não repete respostas 4xx esperadas.
