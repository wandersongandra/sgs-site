# SEO e busca por IA (GEO)

## Técnico
- HTML semântico: um `h1`, um `h2` por seção, `h3/h4` nos itens; listas reais (`ol/ul`), `details/summary` no FAQ.
- `title`, `description`, canonical, Open Graph e Twitter Card em `BaseLayout.astro`.
- **JSON-LD** (`@graph`): `Organization` (contato comercial e `parentOrganization` Gandra Tecnologia), `WebSite`, `SoftwareApplication` (com `featureList` dos 22 módulos) e `FAQPage` (gerado de `faqs` em `content.ts`, o mesmo texto visível na página). Cada detalhe publicado adiciona `WebPage`, `BreadcrumbList` e `FAQPage`, referenciando os IDs existentes de `WebSite` e `SoftwareApplication`.
- `sitemap.xml` e `robots.txt` gerados no build; o sitemap contém 11 rotas públicas (Home, hub, sete detalhes e duas páginas legais) e exclui `404`.
- A navegação interna usa trailing slash nas rotas e `/#secao` para voltar a âncoras da Home.

## Para ChatGPT, Gemini e Perplexity
- Respostas factuais e autocontidas no FAQ ("Quais módulos o SGS tem?", "Dá para trabalhar sem internet?", "O que é a Sophie?", "Para quem é?", "Atende várias empresas?").
- Nome completo ao lado de cada sigla (APR = Análise Preliminar de Risco, PT = Permissão de Trabalho…), o que ajuda os modelos a ligar o produto às buscas de SST.
- Conteúdo visível = conteúdo do JSON-LD (sem texto escondido).

## Indexação
- Por padrão o build é **noindex** (meta robots, `X-Robots-Tag` e `robots.txt` com `Disallow: /`). A prévia em `sgs-site-preview.pages.dev` nunca é indexada.
- No lançamento, build com `PUBLIC_INDEXABLE=true`. A 404 continua noindex sempre.
- `pages.dev` recebe `noindex, nofollow` por regras explícitas em `_headers`, mesmo quando a saída foi construída com o flag de produção para validação.
