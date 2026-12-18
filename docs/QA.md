# Relatório de QA — SGS Segurança (Onda 1)

## Build e Segurança
- **Branch isolada:** `feat/wave1-multipage-legal-modules-hub` (sem merge direto em `main`)
- **Framework:** Astro 7.5.2
- **Typecheck:** `npm run typecheck` — **0 erros, 0 avisos, 0 hints**
- **Dependências:** npm audit --audit-level=moderate — **0 vulnerabilidades**
- **Static QA:** `npm run test:static` — 4 rotas públicas, 22 módulos, headers, sitemap e links verificados
- **Indexação:** `npm run test:indexing:noindex` e `npm run test:indexing:index` — passaram

## QA de navegador
- **Acessibilidade (@axe-core/playwright):** gate configurado para WCAG 2A/2AA em desktop, mobile e menu aberto; resultado definitivo depende da execução do job `browser`.
- **Rede, Console e Layout:** gate configurado para erros de console/pageerror, requisições falhas e overflow horizontal nas quatro rotas; resultado definitivo depende do job `browser`.
- **Interações cobertas no CI:** 4 rotas públicas em desktop/mobile, menu mobile com foco/Escape, abas por teclado, âncoras cross-page, deep link de módulo, no-JS, reduced motion, overflow, console/rede e axe.
- **Execução local nesta revisão:** bloqueada porque o Chromium do Playwright não estava disponível no ambiente; a instalação CDN retornou HTTP 403. O job `browser` do CI instala Chromium, usa cache e publica artefatos em caso de falha.
- **Cabeçalhos e SEO:** `X-Robots-Tag`, CSP estrita com hash, canonical por rota, sitemap com 4 URLs e JSON-LD condicional ao build indexável.
