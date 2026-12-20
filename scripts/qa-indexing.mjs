import { readFile } from 'node:fs/promises';

const mode = process.argv[2] === 'index' ? 'index' : 'noindex';
const { allModules } = await import('../src/data/modules.ts');
const publishedModules = allModules.filter((module) => module.publishPage);
const routes = [
  { path: '/', file: 'dist/index.html' },
  { path: '/modulos/', file: 'dist/modulos/index.html' },
  ...publishedModules.map((module) => ({ path: `/modulos/${module.slug}/`, file: `dist/modulos/${module.slug}/index.html` })),
  { path: '/privacidade/', file: 'dist/privacidade/index.html' },
  { path: '/termos/', file: 'dist/termos/index.html' },
];
const [pages, notFound, headers, robots, sitemap] = await Promise.all([
  Promise.all(routes.map(async (route) => [route, await readFile(route.file, 'utf8')])),
  readFile('dist/404.html', 'utf8'),
  readFile('dist/_headers', 'utf8'),
  readFile('dist/robots.txt', 'utf8'),
  readFile('dist/sitemap.xml', 'utf8'),
]);
const errors = [];
const expectedMeta = mode === 'index' ? 'index, follow' : 'noindex, nofollow';
const extractJsonLd = (html) => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)].map((match) => match[1]);
for (const [route, html] of pages) {
  const meta = html.match(/<meta name="robots" content="([^"]+)"/i)?.[1];
  if (meta !== expectedMeta) errors.push(`${route.path}: robots meta ${meta ?? '(ausente)'} != ${expectedMeta}`);
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/i)?.[1];
  const jsonLd = extractJsonLd(html);
  if (mode === 'index') {
    const expectedCanonical = `https://sgsseguranca.com.br${route.path}`;
    if (canonical !== expectedCanonical) errors.push(`${route.path}: canonical ${canonical ?? '(ausente)'} != ${expectedCanonical}`);
    if (jsonLd.length === 0) errors.push(`${route.path}: JSON-LD ausente no build indexável`);
    for (const [index, block] of jsonLd.entries()) {
      try { JSON.parse(block); } catch { errors.push(`${route.path}: JSON-LD ${index + 1} inválido no build indexável`); }
    }
  } else {
    if (canonical) errors.push(`${route.path}: canonical indevido no build noindex (${canonical})`);
    if (jsonLd.length > 0) errors.push(`${route.path}: JSON-LD vazou no build noindex`);
  }
}
const notFoundRobots = notFound.match(/<meta name="robots" content="([^"]+)"/i)?.[1];
if (notFoundRobots !== 'noindex, nofollow') errors.push(`404: robots meta ${notFoundRobots ?? '(ausente)'}`);
if (/<link rel="canonical"/i.test(notFound)) errors.push('404: canonical indevido');
const broadBlock = headers.slice(0, headers.indexOf('\n/_astro/*'));
const broadNoindex = /X-Robots-Tag:\s*noindex, nofollow/i.test(broadBlock);
if (mode === 'index' && broadNoindex) errors.push('headers: regra ampla noindex em build indexável');
if (mode === 'noindex' && !broadNoindex) errors.push('headers: regra ampla noindex ausente em build preview');
if (mode === 'index') {
  if (!robots.includes('Allow: /') || robots.includes('Disallow: /')) errors.push('robots.txt não permite rastreamento no build indexável');
  if (!robots.includes('Sitemap: https://sgsseguranca.com.br/sitemap.xml')) errors.push('robots.txt sem sitemap no build indexável');
} else if (!robots.includes('Disallow: /')) errors.push('robots.txt não bloqueia preview');
const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
const expectedUrls = routes.map((route) => `https://sgsseguranca.com.br${route.path}`);
if (JSON.stringify([...sitemapUrls].sort()) !== JSON.stringify([...expectedUrls].sort())) errors.push(`sitemap divergente: ${JSON.stringify(sitemapUrls)}`);
if (sitemap.includes('/404')) errors.push('sitemap inclui 404');

if (errors.length) {
  console.error(JSON.stringify({ mode, errors }, null, 2));
  process.exitCode = 1;
} else {
  console.log(`qa-indexing: ${mode} — ${routes.length} rotas públicas e 404 verificados`);
}
