import { readFile } from 'node:fs/promises';

const failures = [];
const expect = (condition, message) => { if (!condition) failures.push(message); };
const read = (file) => readFile(file, 'utf8');
const routes = [
  { path: '/', file: 'dist/index.html', expectedTypes: ['Organization', 'WebSite', 'SoftwareApplication', 'FAQPage'] },
  { path: '/modulos/', file: 'dist/modulos/index.html', expectedTypes: ['CollectionPage', 'BreadcrumbList'] },
  { path: '/privacidade/', file: 'dist/privacidade/index.html', expectedTypes: ['WebPage', 'BreadcrumbList'] },
  { path: '/termos/', file: 'dist/termos/index.html', expectedTypes: ['WebPage', 'BreadcrumbList'] },
];
const routeByPath = new Map(routes.map((route) => [route.path, route]));
const sourceFiles = await Promise.all([
  'package.json', 'astro.config.mjs', 'src/layouts/BaseLayout.astro', 'src/components/Header.astro',
  'src/components/Footer.astro', 'src/components/Modules.astro', 'src/pages/404.astro',
  'src/data/modules.ts', 'src/data/site.ts', 'src/styles/global.css', '.github/workflows/ci.yml',
].map(async (file) => [file, await read(file)]));
const source = Object.fromEntries(sourceFiles);
const packageJson = JSON.parse(source['package.json']);

expect(source['astro.config.mjs'].includes('CF_PAGES_BRANCH'), 'Cloudflare branch guard ausente.');
expect(source['astro.config.mjs'].includes('const INDEXABLE = PUBLIC_INDEXABLE && !isCloudflarePreview'), 'Indexação preview não está fail-closed.');
expect(source['astro.config.mjs'].includes('https://:project.pages.dev/*'), 'Regra de noindex para pages.dev ausente.');
expect(source['astro.config.mjs'].includes('! X-Robots-Tag'), 'Detach de X-Robots-Tag ausente nas regras pages.dev.');
expect(source['astro.config.mjs'].includes('Cross-Origin-Resource-Policy: same-origin'), 'CORP ausente.');
expect(source['astro.config.mjs'].includes('X-Permitted-Cross-Domain-Policies: none'), 'X-Permitted-Cross-Domain-Policies ausente.');
expect(source['src/layouts/BaseLayout.astro'].includes('{indexable && <script type="application/ld+json"'), 'JSON-LD não está condicionado a indexabilidade.');
expect(source['src/layouts/BaseLayout.astro'].includes("!noindex ? new URL"), 'Canonical de páginas noindex não está suprimido.');
expect(source['src/components/Header.astro'].includes('data-section-link'), 'Navegação sem marcador de seção.');
expect(source['src/components/Header.astro'].includes('homeSectionHref'), 'Navegação cross-page não usa helper de seção.');
expect(source['src/components/Footer.astro'].includes('/privacidade/'), 'Footer sem links legais.');
expect(source['src/pages/404.astro'].includes('/modulos/'), '404 sem link útil para catálogo.');
expect(source['src/styles/global.css'].includes('scroll-margin-top'), 'Alvos de âncora sem scroll-margin-top.');
expect(source['src/styles/global.css'].includes('.legal-content'), 'Estilos de páginas legais ausentes.');
expect(source['src/data/site.ts'].includes("controllerName: 'Gandra Tecnologia'"), 'Identificador do controlador não está centralizado.');
expect(!Object.values(source).some((value) => value.includes('TODO') || value.includes('FIXME') || value.includes('Lorem ipsum')), 'Placeholder de produção encontrado.');
expect(typeof packageJson.scripts?.typecheck === 'string' && typeof packageJson.scripts?.['test:e2e'] === 'string', 'Scripts de qualidade ausentes.');

const headers = await read('dist/_headers');
const broadHeaderBlock = headers.slice(0, headers.indexOf('\n/_astro/*'));
for (const header of ['Content-Security-Policy:', 'Strict-Transport-Security:', 'X-Content-Type-Options:', 'X-Frame-Options:', 'Referrer-Policy:', 'Permissions-Policy:']) {
  expect((broadHeaderBlock.match(new RegExp(`^  ${header}`, 'gm')) || []).length === 1, `Header de segurança ausente ou duplicado: ${header}`);
}
expect(headers.includes('https://:version.:project.pages.dev/*'), 'Regra pages.dev version ausente.');
expect(headers.includes('Cache-Control: public, max-age=31536000, immutable'), 'Cache imutável do Astro ausente.');
expect(!headers.includes('max-age=86400, immutable'), 'Imagem PNG/SVG recebeu immutable indevido.');
expect((headers.match(/^  Cache-Control:/gm) || []).length === 3, 'Políticas Cache-Control esperadas não conferem.');

const htmlByPath = new Map();
const titles = new Set();
for (const route of routes) {
  const html = await read(route.file);
  htmlByPath.set(route.path, html);
  const title = html.match(/<title>([^<]+)<\/title>/i)?.[1]?.trim();
  const description = html.match(/<meta name="description" content="([^"]+)"/i)?.[1]?.trim();
  const h1Count = (html.match(/<h1\b/gi) || []).length;
  expect(title, `Título ausente em ${route.path}`);
  expect(description, `Meta description ausente em ${route.path}`);
  expect(!titles.has(title), `Título duplicado em ${route.path}: ${title}`);
  titles.add(title);
  expect(h1Count === 1, `${route.path} precisa de exatamente um h1 (encontrados ${h1Count}).`);
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/i)?.[1];
  expect(canonical === `https://sgsseguranca.com.br${route.path}`, `Canonical inválido em ${route.path}: ${canonical}`);
  const headings = [...html.matchAll(/<h([1-6])\b/gi)].map((match) => Number(match[1]));
  for (let index = 1; index < headings.length; index += 1) expect(headings[index] <= headings[index - 1] + 1, `Salto de heading em ${route.path}: h${headings[index - 1]} para h${headings[index]}`);
  const scripts = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)].map((match) => JSON.parse(match[1]));
  const jsonText = JSON.stringify(scripts);
  const robotsMeta = html.match(/<meta name="robots" content="([^"]+)"/i)?.[1];
  if (robotsMeta === 'index, follow') {
    for (const type of route.expectedTypes) expect(jsonText.includes(`"${type}"`), `JSON-LD ${type} ausente em ${route.path}`);
  } else {
    expect(scripts.length === 0, `JSON-LD vazou em build noindex: ${route.path}`);
  }
  expect(!/\b(?:TODO|FIXME)\b|Lorem ipsum|example\.com|\[PREENCHER\]/.test(html), `Placeholder na saída ${route.path}`);
}
const notFound = await read('dist/404.html');
expect((notFound.match(/<h1\b/gi) || []).length === 1, '404 precisa de exatamente um h1.');
expect(!/<link rel="canonical"/i.test(notFound), '404 não pode emitir canonical.');
expect(!/<script type="application\/ld\+json"/i.test(notFound), '404 não pode emitir JSON-LD.');
expect(notFound.includes('noindex, nofollow'), '404 precisa de noindex.');

const sitemap = await read('dist/sitemap.xml');
const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
expect(JSON.stringify(sitemapUrls) === JSON.stringify(routes.map((route) => `https://sgsseguranca.com.br${route.path}`)), 'Sitemap não corresponde exatamente às rotas públicas.');
expect(!sitemap.includes('/404'), 'Sitemap inclui 404.');
const robots = await read('dist/robots.txt');
expect(robots.includes('Disallow: /') || robots.includes('Allow: /'), 'robots.txt sem regra principal.');

for (const [routePath, html] of htmlByPath) {
  for (const match of html.matchAll(/<a\b[^>]*\bhref="(\/[^"#?]*)([^"?]*)"/gi)) {
    const hrefPath = match[1] === '' ? '/' : match[1];
    const normalized = hrefPath === '/' ? '/' : `${hrefPath.replace(/\/$/, '')}/`;
    expect(routeByPath.has(normalized) || normalized === '/', `Link interno sem rota conhecida em ${routePath}: ${hrefPath}`);
  }
  for (const match of html.matchAll(/href="(\/[^"?]*#[^"]+)"/gi)) {
    const [, href] = match;
    const [hrefPath, fragment] = href.split('#');
    const targetHtml = htmlByPath.get(hrefPath === '' || hrefPath === '/' ? '/' : `${hrefPath.replace(/\/$/, '')}/`);
    expect(targetHtml?.includes(`id="${fragment}"`), `Âncora quebrada em ${routePath}: ${href}`);
  }
}

const moduleSource = source['src/data/modules.ts'];
expect((moduleSource.match(/item\('/g) || []).length === 22, 'Catálogo tipado não contém exatamente 22 módulos.');
expect((moduleSource.match(/slug:/g) || []).length >= 2, 'Slug não está tipado e centralizado no módulo.');
expect((moduleSource.match(/publishPage: false/g) || []).length >= 2, 'Flag publishPage deve ser explícita e fail-closed.');
expect((htmlByPath.get('/modulos/').match(/<article id="[^"]+" class="module-detail"/g) || []).length === 22, 'Hub não renderiza os 22 módulos.');

if (failures.length) {
  console.error(failures.map((failure) => `FAIL: ${failure}`).join('\n'));
  process.exitCode = 1;
} else {
  console.log(`qa-static: ${routes.length} rotas, 22 módulos, headers, sitemap e links verificados`);
}
