import { readFile, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { validateModulePages } from './module-quality.mjs';

const failures = [];
const expect = (condition, message) => { if (!condition) failures.push(message); };
const read = (file) => readFile(file, 'utf8');
const { allModules, assertPublicationInvariant, publishedModules } = await import('../src/data/modules.ts');
const { site } = await import('../src/data/site.ts');
assertPublicationInvariant(allModules);
const routes = [
  { path: '/', file: 'dist/index.html', expectedTypes: ['Organization', 'WebSite', 'SoftwareApplication', 'FAQPage'] },
  { path: '/modulos/', file: 'dist/modulos/index.html', expectedTypes: ['CollectionPage', 'BreadcrumbList'] },
  ...publishedModules.map((module) => ({ path: `/modulos/${module.slug}/`, file: `dist/modulos/${module.slug}/index.html`, expectedTypes: ['WebPage', 'BreadcrumbList', 'FAQPage'], module })),
  { path: '/privacidade/', file: 'dist/privacidade/index.html', expectedTypes: ['WebPage', 'BreadcrumbList'] },
  { path: '/termos/', file: 'dist/termos/index.html', expectedTypes: ['WebPage', 'BreadcrumbList'] },
];
const routeByPath = new Map(routes.map((route) => [route.path, route]));
const sourceFiles = await Promise.all([
  'package.json', 'astro.config.mjs', 'src/layouts/BaseLayout.astro', 'src/components/Header.astro',
  'src/components/Footer.astro', 'src/components/Modules.astro', 'src/pages/404.astro',
  'src/data/modules.ts', 'src/data/module-pages.ts', 'src/data/site.ts', 'src/layouts/ModuleLayout.astro',
  'src/pages/modulos/[slug].astro', 'src/styles/global.css', '.github/workflows/ci.yml',
].map(async (file) => [file, await read(file)]));
const source = Object.fromEntries(sourceFiles);
const packageJson = JSON.parse(source['package.json']);

expect(source['astro.config.mjs'].includes('CF_PAGES_BRANCH'), 'Cloudflare branch guard ausente.');
expect(source['astro.config.mjs'].includes('const INDEXABLE = PUBLIC_INDEXABLE && !isCloudflarePreview'), 'Indexação preview não está fail-closed.');
expect(source['astro.config.mjs'].includes('https://:project.pages.dev/*'), 'Regra de noindex para pages.dev ausente.');
expect(source['astro.config.mjs'].includes('! X-Robots-Tag'), 'Detach de X-Robots-Tag ausente nas regras pages.dev.');
expect(source['astro.config.mjs'].includes('Cross-Origin-Resource-Policy: same-origin'), 'CORP ausente.');
expect(source['astro.config.mjs'].includes('X-Permitted-Cross-Domain-Policies: none'), 'X-Permitted-Cross-Domain-Policies ausente.');
expect(source['src/layouts/BaseLayout.astro'].includes('{isIndexable && <script type="application/ld+json"'), 'JSON-LD não está condicionado à mesma decisão efetiva de indexabilidade.');
expect(source['src/components/Header.astro'].includes('data-section-link'), 'Navegação sem marcador de seção.');
expect(source['src/components/Header.astro'].includes('homeSectionHref'), 'Navegação cross-page não usa helper de seção.');
expect(source['src/components/Footer.astro'].includes('/privacidade/'), 'Footer sem links legais.');
expect(source['src/pages/404.astro'].includes('/modulos/'), '404 sem link útil para catálogo.');
expect(source['src/styles/global.css'].includes('scroll-margin-top'), 'Alvos de âncora sem scroll-margin-top.');
expect(source['src/styles/global.css'].includes('.legal-content'), 'Estilos de páginas legais ausentes.');
expect(source['src/data/site.ts'].includes("controllerName: 'Gandra Tecnologia'"), 'Identificador do controlador não está centralizado.');
expect(!Object.values(source).some((value) => value.includes('TODO') || value.includes('FIXME') || value.includes('Lorem ipsum')), 'Placeholder de produção encontrado.');
expect(typeof packageJson.scripts?.typecheck === 'string' && typeof packageJson.scripts?.['test:e2e'] === 'string', 'Scripts de qualidade ausentes.');
expect(source['src/pages/modulos/[slug].astro'].includes('getStaticPaths'), 'Rota de detalhe sem getStaticPaths tipado.');
expect(source['src/layouts/ModuleLayout.astro'].includes('data-thin-body'), 'Corpo determinístico para gate anti-conteúdo raso ausente.');
expect(source['astro.config.mjs'].includes('validateModulePages'), 'Gate anti-conteúdo raso não está no hook de build.');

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
  const headings = [...html.matchAll(/<h([1-6])\b/gi)].map((match) => Number(match[1]));
  for (let index = 1; index < headings.length; index += 1) expect(headings[index] <= headings[index - 1] + 1, `Salto de heading em ${route.path}: h${headings[index - 1]} para h${headings[index]}`);
  const scripts = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)].map((match) => JSON.parse(match[1]));
  const jsonText = JSON.stringify(scripts);
  const robotsMeta = html.match(/<meta name="robots" content="([^"]+)"/i)?.[1];
  if (robotsMeta === 'index, follow') {
    expect(canonical === `https://sgsseguranca.com.br${route.path}`, `Canonical inválido em ${route.path}: ${canonical}`);
    for (const type of route.expectedTypes) expect(jsonText.includes(`"${type}"`), `JSON-LD ${type} ausente em ${route.path}`);
    if (route.module) {
      expect(html.includes(`data-module-slug="${route.module.slug}"`), `Página de detalhe sem slug renderizado: ${route.path}`);
      expect(jsonText.includes(`"${site.canonicalUrl}/#site"`), `Página de detalhe sem referência ao WebSite: ${route.path}`);
      expect(jsonText.includes(`"${site.canonicalUrl}/#app"`), `Página de detalhe sem referência ao SoftwareApplication: ${route.path}`);
    }
  } else {
    expect(robotsMeta === 'noindex, nofollow', `Robots meta inválido em ${route.path}: ${robotsMeta}`);
    expect(!canonical, `Canonical vazou em build noindex: ${route.path}`);
    expect(scripts.length === 0, `JSON-LD vazou em build noindex: ${route.path}`);
  }
  expect(!/\b(?:TODO|FIXME)\b|Lorem ipsum|example\.com|\[PREENCHER\]/.test(html), `Placeholder na saída ${route.path}`);
}
const heavyMotionPattern = /\b(?:gsap|ScrollTrigger|Lenis|lenis)\b/i;
const loadedScriptText = async (routePath) => {
  const html = htmlByPath.get(routePath) ?? '';
  const refs = [...html.matchAll(/<script[^>]+src="([^"]+)"/gi)].map((match) => match[1]);
  const chunks = await Promise.all(refs.map((href) => read(`dist${href}`)));
  return chunks.join('\n');
};
const homeMotionBundle = await loadedScriptText('/');
const internalMotionBundle = await loadedScriptText('/modulos/apr/');
const legalMotionBundle = await loadedScriptText('/privacidade/');
expect(heavyMotionPattern.test(homeMotionBundle), 'Home não carregou o bundle full de motion esperado.');
expect(!heavyMotionPattern.test(internalMotionBundle), 'GSAP/Lenis vazou para uma página interna.');
expect(!heavyMotionPattern.test(legalMotionBundle), 'GSAP/Lenis vazou para uma página legal.');
const notFound = await read('dist/404.html');
expect((notFound.match(/<h1\b/gi) || []).length === 1, '404 precisa de exatamente um h1.');
expect(!/<link rel="canonical"/i.test(notFound), '404 não pode emitir canonical.');
expect(!/<script type="application\/ld\+json"/i.test(notFound), '404 não pode emitir JSON-LD.');
expect(notFound.includes('noindex, nofollow'), '404 precisa de noindex.');

const sitemap = await read('dist/sitemap.xml');
const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
const expectedSitemapUrls = routes.map((route) => `https://sgsseguranca.com.br${route.path}`);
expect(JSON.stringify([...sitemapUrls].sort()) === JSON.stringify([...expectedSitemapUrls].sort()), 'Sitemap não corresponde exatamente às rotas públicas.');
const detailRoutes = routes.filter((route) => route.module);
const generatedDetailPages = (await Promise.all(detailRoutes.map(async (route) => {
  try {
    await read(route.file);
    return true;
  } catch {
    return false;
  }
}))).filter(Boolean).length;
const sitemapDetailUrls = sitemapUrls.filter((url) => publishedModules.some((module) => url === `https://sgsseguranca.com.br/modulos/${module.slug}/`));
expect(detailRoutes.length === publishedModules.length, `Rotas de detalhe esperadas (${publishedModules.length}) não correspondem ao catálogo (${detailRoutes.length}).`);
expect(generatedDetailPages === publishedModules.length, `Páginas de detalhe geradas em dist (${generatedDetailPages}) não correspondem aos módulos publicados (${publishedModules.length}).`);
expect(sitemapDetailUrls.length === publishedModules.length, `Rotas de detalhe no sitemap (${sitemapDetailUrls.length}) não correspondem aos módulos publicados (${publishedModules.length}).`);
expect(!sitemap.includes('/404'), 'Sitemap inclui 404.');
const sitemapLastmods = [...sitemap.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((match) => match[1]);
expect(sitemapLastmods.length === routes.length && sitemapLastmods.every((date) => date === site.contentUpdatedAt), `lastmod do sitemap não corresponde à data de conteúdo ${site.contentUpdatedAt}.`);
const robots = await read('dist/robots.txt');
const indexableOutput = /<meta name="robots" content="index, follow"/i.test(htmlByPath.get('/'));
if (indexableOutput) {
  expect(robots.includes('Allow: /'), 'robots.txt de produção precisa permitir rastreamento.');
  expect(!robots.includes('Disallow: /'), 'robots.txt de produção não pode bloquear rastreamento.');
  expect(robots.includes('Sitemap: https://sgsseguranca.com.br/sitemap.xml'), 'robots.txt de produção precisa apontar para o sitemap canônico.');
} else {
  expect(robots.includes('Disallow: /'), 'robots.txt de preview precisa bloquear rastreamento.');
}

const walkHtml = async (directory) => {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const entryPath = `${directory}/${entry.name}`;
    if (entry.isDirectory()) files.push(...(await walkHtml(entryPath)));
    else if (entry.isFile() && entry.name.endsWith('.html')) files.push(entryPath);
  }
  return files.sort();
};
const csp = headers.match(/^  Content-Security-Policy: (.+)$/m)?.[1] ?? '';
for (const file of await walkHtml('dist')) {
  const html = await read(file);
  for (const match of html.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*application\/ld\+json)[^>]*>([\s\S]*?)<\/script>/g)) {
    const hash = `'sha256-${createHash('sha256').update(match[1]).digest('base64')}'`;
    expect(csp.includes(hash), `Hash CSP ausente para script inline em ${file}: ${hash}`);
  }
}

for (const [routePath, html] of htmlByPath) {
  for (const match of html.matchAll(/<a\b[^>]*\bhref="(\/[^\"]*)"/gi)) {
    const href = match[1];
    const hrefPath = href.split(/[?#]/, 1)[0] || '/';
    const normalized = hrefPath === '/' ? '/' : `${hrefPath.replace(/\/$/, '')}/`;
    if (routeByPath.has(normalized) && normalized !== '/') expect(hrefPath.endsWith('/'), `Link de rota pública sem trailing slash em ${routePath}: ${href}`);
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
const slugs = allModules.map((module) => module.slug);
expect(allModules.length === 22, `Catálogo importado precisa conter 22 módulos (encontrados ${allModules.length}).`);
expect(new Set(slugs).size === 22, 'Slugs dos módulos não são únicos.');
expect(slugs.every((slug) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)), 'Slug de módulo fora do formato kebab-case ASCII.');
expect(publishedModules.length === 7, `A Onda 2 precisa publicar sete módulos (encontrados ${publishedModules.length}).`);
expect(publishedModules.every((module) => Boolean(module.page)), 'Todo módulo publicado precisa ter conteúdo de detalhe.');
expect((moduleSource.match(/slug:/g) || []).length >= 2, 'Slug não está tipado e centralizado no módulo.');
expect((moduleSource.match(/publishPage/g) || []).length >= 2, 'Flag publishPage deve ser explícita e fail-closed.');
const moduleIds = [...htmlByPath.get('/modulos/').matchAll(/<article id="([^"]+)" class="module-detail"/g)].map((match) => match[1]);
expect(moduleIds.length === 22, 'Hub não renderiza os 22 módulos.');
expect(new Set(moduleIds).size === 22, 'IDs dos artigos do hub não são únicos.');
const hubDetailLinks = [...htmlByPath.get('/modulos/').matchAll(/class="module-detail-link" href="(\/modulos\/[^"/]+\/?)"/g)].map((match) => match[1].replace(/\/$/, ''));
expect(hubDetailLinks.length === publishedModules.length, `Hub deve linkar somente os ${publishedModules.length} módulos publicados.`);
expect(new Set(hubDetailLinks).size === publishedModules.length, 'Links de detalhes duplicados no hub.');
expect(hubDetailLinks.every((link) => publishedModules.some((module) => `/modulos/${module.slug}` === link)), 'Hub possui link para módulo não publicado.');

try {
  validateModulePages({
    pages: publishedModules.map((module) => ({
      slug: module.slug,
      html: htmlByPath.get(`/modulos/${module.slug}/`) ?? '',
      summary: module.shortSummary,
    })),
  });
} catch (error) {
  failures.push(error instanceof Error ? error.message : String(error));
}

if (failures.length) {
  console.error(failures.map((failure) => `FAIL: ${failure}`).join('\n'));
  process.exitCode = 1;
} else {
  console.log(`qa-static: ${routes.length} rotas, 22 módulos, ${publishedModules.length} páginas de detalhe, headers, sitemap, links e gate anti-conteúdo verificados`);
}
