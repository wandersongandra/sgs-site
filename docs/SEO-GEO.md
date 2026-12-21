# SEO e busca por IA (GEO)

## Técnico
- HTML semântico: um `h1`, títulos em ordem, `h3` nos itens e listas reais (`ol/ul`). Não há FAQ repetido no catálogo de módulos.
- `title`, `description`, canonical, Open Graph e Twitter Card em `BaseLayout.astro`.
- **JSON-LD** (`@graph`): `Organization` (contato comercial), `WebSite` e `SoftwareApplication` (com `featureList` dos 22 módulos). Cada detalhe publicado adiciona `WebPage` e `BreadcrumbList`, referenciando os IDs existentes de `WebSite` e `SoftwareApplication`; não há FAQ estruturado sem FAQ visível equivalente.
- `sitemap.xml` e `robots.txt` gerados no build; o sitemap contém 11 rotas públicas (Home, hub, sete detalhes e duas páginas legais) e exclui `404`.
- A navegação interna usa trailing slash nas rotas e `/#secao` para voltar a âncoras da Home.

## Para ChatGPT, Gemini e Perplexity
- Respostas factuais e autocontidas nas seções da Home e nas páginas de módulo; os 22 módulos, limites offline e a Sophie aparecem sem bloco de FAQ repetido.
- Nome completo ao lado de cada sigla (APR = Análise Preliminar de Risco, PT = Permissão de Trabalho…), o que ajuda os modelos a ligar o produto às buscas de SST.
- Conteúdo visível = conteúdo do JSON-LD (sem texto escondido).

## Indexação
- Por padrão o build é **noindex** (meta robots, `X-Robots-Tag` e `robots.txt` com `Disallow: /`). A prévia em `sgs-site-preview.pages.dev` nunca é indexada.
- No lançamento, build com `PUBLIC_INDEXABLE=true`. A 404 continua noindex sempre.
- `pages.dev` recebe `noindex, nofollow` por regras explícitas em `_headers`, mesmo quando a saída foi construída com o flag de produção para validação.
