import { edgePolicy, site } from '../src/data/site.ts';
import { allModules, publishedModules } from '../src/data/modules.ts';
import { applyResultPolicies, classifyProbeError, describeProbeError } from './verify-deploy-core.mjs';

const DEFAULT_TIMEOUT = 10_000;
const DEFAULT_RETRIES = 2;
const REQUEST_DELAY = 75;
const USER_AGENT = 'sgs-site-deploy-verifier/1.0 (+https://sgsseguranca.com.br/)';
const STATIC_ROUTES = ['/', '/modulos/', '/privacidade/', '/termos/'];
const PUBLIC_ROUTES = [
  ...STATIC_ROUTES,
  ...publishedModules.map((module) => `/modulos/${module.slug}/`),
];
const UNPUBLISHED_ROUTES = allModules
  .filter((module) => !module.publishPage)
  .map((module) => `/modulos/${module.slug}/`);
const DETAIL_ROUTE = `/modulos/${publishedModules[0]?.slug ?? ''}/`;
const EXPECTED_HEADERS = {
  'strict-transport-security': edgePolicy.hsts.value,
  'x-frame-options': 'DENY',
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'permissions-policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  'cross-origin-opener-policy': 'same-origin',
  'cross-origin-resource-policy': 'same-origin',
  'x-permitted-cross-domain-policies': 'none',
};
const HELP = `Uso:
  node scripts/verify-deploy.mjs --base https://sgsseguranca.com.br --mode production
    [--pages-dev https://<projeto>.pages.dev]
    [--preview https://<branch-ou-hash>.<projeto>.pages.dev]
    [--timeout 10000] [--retries 2] [--json] [--strict] [--require-complete]

Opções:
  --base URL       Alvo principal a verificar (obrigatório; HTTPS).
  --mode MODE      production ou preview (obrigatório).
  --pages-dev URL  Apex pages.dev que serve o build de produção (opcional).
  --preview URL    Preview pages.dev que serve o build noindex (opcional).
  --timeout MS     Timeout por GET; padrão 10000.
  --retries N      Tentativas extras somente para rede/5xx; padrão 2.
  --json           Emite somente o relatório JSON.
  --strict         Promove WARN a FAIL.
  --require-complete Falha se alguma checagem ficar INCONCLUSIVO.
  --help           Mostra esta ajuda.

Códigos de saída:
  0  Nenhuma checagem FAIL (INCONCLUSIVO é permitido sem --require-complete).
  1  Uma ou mais checagens FAIL, ou INCONCLUSIVO com --require-complete.
  2  Erro de uso/configuração.`;

class UsageError extends Error {}

function parseArgs(argv) {
  const options = { timeout: DEFAULT_TIMEOUT, retries: DEFAULT_RETRIES, json: false, strict: false, requireComplete: false };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--help') return { help: true };
    if (arg === '--json') { options.json = true; continue; }
    if (arg === '--strict') { options.strict = true; continue; }
    if (arg === '--require-complete') { options.requireComplete = true; continue; }
    if (!['--base', '--mode', '--pages-dev', '--preview', '--timeout', '--retries'].includes(arg)) {
      throw new UsageError(`Opção desconhecida: ${arg}`);
    }
    const value = argv[index + 1];
    if (!value || value.startsWith('--')) throw new UsageError(`Valor ausente para ${arg}.`);
    options[arg.slice(2).replace('-', '_')] = value;
    index += 1;
  }

  if (!options.base) throw new UsageError('--base é obrigatório.');
  if (!options.mode) throw new UsageError('--mode é obrigatório.');
  if (!['production', 'preview'].includes(options.mode)) throw new UsageError('--mode deve ser production ou preview.');
  options.timeout = Number(options.timeout);
  options.retries = Number(options.retries);
  if (!Number.isInteger(options.timeout) || options.timeout < 1) throw new UsageError('--timeout deve ser um inteiro positivo.');
  if (!Number.isInteger(options.retries) || options.retries < 0) throw new UsageError('--retries deve ser um inteiro não negativo.');
  for (const key of ['base', 'pages_dev', 'preview']) {
    if (options[key] === undefined) continue;
    let parsed;
    try { parsed = new URL(options[key]); } catch { throw new UsageError(`${key} não é uma URL válida.`); }
    if (parsed.protocol !== 'https:' || !parsed.hostname || parsed.search || parsed.hash) {
      throw new UsageError(`${key} deve ser uma URL HTTPS sem query ou fragmento.`);
    }
    options[key] = parsed.origin;
  }
  return options;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const normalizeHeader = (value) => value?.replace(/\s+/g, ' ').trim() ?? null;
const routeUrl = (origin, route) => new URL(route, `${origin}/`).href;
const responseLocation = (entry) => entry?.response?.headers.get('location') ?? null;
const responseMeasured = (entry) => {
  if (!entry) return 'não medido';
  if (!entry.response) return describeProbeError(entry.error, entry.probeClass);
  const location = responseLocation(entry);
  return `${entry.response.status}${location ? ` Location: ${location}` : ''}`;
};

async function request(url, { timeout, retries }) {
  let attempt = 0;
  while (true) {
    try {
      const response = await fetch(url, {
        redirect: 'manual',
        signal: AbortSignal.timeout(timeout),
        headers: {
          accept: '*/*',
          'user-agent': USER_AGENT,
        },
      });
      if (response.status >= 500 && attempt < retries) {
        await sleep(250 * (2 ** attempt));
        attempt += 1;
        continue;
      }
      const body = await response.text();
      await sleep(REQUEST_DELAY);
      return { response, body, attempts: attempt + 1 };
    } catch (error) {
      const probeClass = classifyProbeError(error);
      if (probeClass === 'INCONCLUSIVO' && attempt < retries) {
        await sleep(250 * (2 ** attempt));
        attempt += 1;
        continue;
      }
      await sleep(REQUEST_DELAY);
      return { response: null, body: '', error, probeClass, attempts: attempt + 1 };
    }
  }
}

function extractMeta(html, name) {
  const tag = [...html.matchAll(/<meta\b[^>]*>/gi)]
    .map((match) => match[0])
    .find((candidate) => new RegExp(`\\bname\\s*=\\s*["']${name}["']`, 'i').test(candidate));
  return tag?.match(/\bcontent\s*=\s*["']([^"']*)["']/i)?.[1] ?? null;
}

function extractCanonical(html) {
  const tag = html.match(/<link\b[^>]*\brel\s*=\s*["']canonical["'][^>]*>/i)?.[0];
  return tag?.match(/\bhref\s*=\s*["']([^"']+)["']/i)?.[1] ?? null;
}

function extractJsonLd(html) {
  return [...html.matchAll(/<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)]
    .map((match) => match[1]);
}

function extractAsset(html, pattern) {
  for (const match of html.matchAll(/\b(?:src|href)\s*=\s*["']([^"']+)["']/gi)) {
    const href = match[1];
    if (pattern.test(href)) return href;
  }
  return null;
}

function custom404Marker(html) {
  return html.includes('Erro 404') && html.includes('Esta página não existe.');
}

function expectedCanonical(route, target) {
  return target.indexable ? `${site.url}${route}` : null;
}

function targetSpecs(options) {
  const targets = [{
    key: 'base',
    label: 'base',
    origin: options.base,
    kind: options.mode,
    indexable: options.mode === 'production',
  }];
  if (options.pages_dev) targets.push({ key: 'pages-dev', label: 'pages.dev apex', origin: options.pages_dev, kind: 'pages-dev', indexable: true });
  if (options.preview) targets.push({ key: 'preview', label: 'pages.dev preview', origin: options.preview, kind: 'preview', indexable: false });
  return targets;
}

function addResult(results, target, check, expected, measured, status, entry = null) {
  const finalStatus = entry && !entry.response
    ? (entry.probeClass ?? classifyProbeError(entry.error))
    : status;
  results.push({ target, check, expected, measured, status: finalStatus });
}

async function verifyTarget(target, options, results, cache, notices) {
  const get = async (url) => {
    if (!cache.has(url)) cache.set(url, request(url, options));
    return cache.get(url);
  };
  const pages = new Map();
  const pageFor = async (route) => {
    if (!pages.has(route)) pages.set(route, await get(routeUrl(target.origin, route)));
    return pages.get(route);
  };
  const targetLabel = target.label;

  for (const route of PUBLIC_ROUTES) {
    const entry = await pageFor(route);
    const direct = entry.response?.status === 200 && !responseLocation(entry);
    addResult(results, targetLabel, `status direto ${route}`, '200 sem redirect', responseMeasured(entry), direct ? 'PASS' : 'FAIL', entry);
  }

  for (const route of PUBLIC_ROUTES.filter((value) => value !== '/')) {
    const slashless = route.slice(0, -1);
    const entry = await get(routeUrl(target.origin, slashless));
    const location = responseLocation(entry);
    let measured = responseMeasured(entry);
    if (location) {
      try { measured += ` -> ${new URL(location, routeUrl(target.origin, slashless)).href}`; } catch { /* keep measured status */ }
    }
    addResult(results, targetLabel, `variante sem slash ${slashless}`, `308 para ${route}`, measured, 'INFO', entry);
  }

  let first404 = null;
  for (const route of UNPUBLISHED_ROUTES) {
    const entry = await pageFor(route);
    if (!first404) first404 = entry;
    const valid = entry.response?.status === 404 && custom404Marker(entry.body);
    addResult(results, targetLabel, `módulo não publicado ${route}`, '404 com página customizada', responseMeasured(entry), valid ? 'PASS' : 'FAIL', entry);
  }

  const root = await pageFor('/');
  const detail = await pageFor(DETAIL_ROUTE);
  for (const [route, entry] of [['/', root], [DETAIL_ROUTE, detail]]) {
    const csp = entry.response?.headers.get('content-security-policy') ?? null;
    const requiredDirectives = ["default-src 'self'", "object-src 'none'", "base-uri 'self'", "form-action 'none'", "frame-ancestors 'none'"];
    const cspOk = Boolean(csp) && !csp.includes(',') && requiredDirectives.every((directive) => csp.includes(directive));
    addResult(results, targetLabel, `CSP ${route}`, 'uma política contendo as cinco diretivas obrigatórias', csp ?? 'ausente', cspOk ? 'PASS' : 'FAIL', entry);
    for (const [header, expected] of Object.entries(EXPECTED_HEADERS)) {
      const measured = entry.response?.headers.get(header) ?? null;
      const ok = normalizeHeader(measured) === normalizeHeader(expected);
      addResult(results, targetLabel, `${header} ${route}`, expected, measured ?? 'ausente', ok ? 'PASS' : 'FAIL', entry);
    }
    const expectedXRobots = target.kind === 'production' ? null : 'noindex, nofollow';
    const measuredXRobots = entry.response?.headers.get('x-robots-tag') ?? null;
    const xRobotsOk = expectedXRobots === null ? measuredXRobots === null : normalizeHeader(measuredXRobots) === expectedXRobots;
    addResult(results, targetLabel, `X-Robots-Tag ${route}`, expectedXRobots ?? 'ausente', measuredXRobots ?? 'ausente', xRobotsOk ? 'PASS' : 'FAIL', entry);
    const cache = entry.response?.headers.get('cache-control') ?? null;
    const cacheOk = cache === null || (/(^|[,; ])max-age=0(?:[,; ]|$)/i.test(cache) && /(^|[,; ])must-revalidate(?:[,; ]|$)/i.test(cache));
    addResult(results, targetLabel, `cache HTML ${route}`, 'max-age=0 + must-revalidate ou ausência de regra própria', cache ?? 'ausente (default Pages)', cacheOk ? 'PASS' : 'FAIL', entry);
  }

  const expectedRobotsMeta = target.indexable ? 'index, follow' : 'noindex, nofollow';
  for (const [route, entry] of [['/', root], [DETAIL_ROUTE, detail]]) {
    const measured = extractMeta(entry.body, 'robots') ?? 'ausente';
    addResult(results, targetLabel, `meta robots ${route}`, expectedRobotsMeta, measured, measured === expectedRobotsMeta ? 'PASS' : 'FAIL', entry);
    const canonical = extractCanonical(entry.body);
    const expected = expectedCanonical(route, target);
    addResult(results, targetLabel, `canonical ${route}`, expected ?? 'ausente', canonical ?? 'ausente', canonical === expected ? 'PASS' : 'FAIL', entry);
    const scripts = extractJsonLd(entry.body);
    let parseable = scripts.length > 0;
    for (const script of scripts) {
      try { JSON.parse(script); } catch { parseable = false; }
    }
    const jsonLdOk = target.indexable ? parseable : scripts.length === 0;
    addResult(results, targetLabel, `JSON-LD ${route}`, target.indexable ? 'presente e parseável' : 'ausente', `${scripts.length} bloco(s)${parseable ? '' : ' inválido(s)'}`, jsonLdOk ? 'PASS' : 'FAIL', entry);
  }

  if (first404) {
    const measuredRobots = extractMeta(first404.body, 'robots') ?? 'ausente';
    addResult(results, targetLabel, 'meta robots 404', 'noindex, nofollow', measuredRobots, measuredRobots === 'noindex, nofollow' ? 'PASS' : 'FAIL', first404);
    const canonical404 = extractCanonical(first404.body);
    addResult(results, targetLabel, 'canonical 404', 'ausente', canonical404 ?? 'ausente', canonical404 === null ? 'PASS' : 'FAIL', first404);
    const json404 = extractJsonLd(first404.body);
    addResult(results, targetLabel, 'JSON-LD 404', 'ausente', `${json404.length} bloco(s)`, json404.length === 0 ? 'PASS' : 'FAIL', first404);
    const expected404XRobots = target.kind === 'production' ? null : 'noindex, nofollow';
    const measured404XRobots = first404.response?.headers.get('x-robots-tag') ?? null;
    const x404Ok = expected404XRobots === null ? measured404XRobots === null : normalizeHeader(measured404XRobots) === expected404XRobots;
    addResult(results, targetLabel, 'X-Robots-Tag 404', expected404XRobots ?? 'ausente', measured404XRobots ?? 'ausente', x404Ok ? 'PASS' : 'FAIL', first404);
  }

  const robots = await get(routeUrl(target.origin, '/robots.txt'));
  const robotsBody = robots.body;
  const robotsOk = robots.response?.status === 200
    && (target.indexable
      ? robotsBody.includes('User-agent: *') && robotsBody.includes('Allow: /') && robotsBody.includes(`Sitemap: ${site.url}/sitemap.xml`) && !robotsBody.includes('Disallow: /')
      : robotsBody.includes('User-agent: *') && robotsBody.includes('Disallow: /'));
  addResult(results, targetLabel, 'robots.txt', target.indexable ? 'Allow: / + Sitemap canônico' : 'Disallow: /', `${responseMeasured(robots)} ${robotsBody.trim() || '(vazio)'}`, robotsOk ? 'PASS' : 'FAIL', robots);

  const sitemap = await get(routeUrl(target.origin, '/sitemap.xml'));
  const sitemapUrls = [...sitemap.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  const sitemapDates = [...sitemap.body.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((match) => match[1]);
  const expectedSitemap = PUBLIC_ROUTES.map((route) => `${site.url}${route}`);
  const sitemapUrlsSorted = [...sitemapUrls].sort();
  const expectedSitemapSorted = [...expectedSitemap].sort();
  const sitemapOk = sitemap.response?.status === 200
    && JSON.stringify(sitemapUrlsSorted) === JSON.stringify(expectedSitemapSorted)
    && sitemapDates.length === expectedSitemap.length
    && sitemapDates.every((date) => date === site.contentUpdatedAt)
    && !sitemapUrls.some((url) => url.includes('/404') || UNPUBLISHED_ROUTES.some((route) => url === `${site.url}${route}`));
  addResult(results, targetLabel, 'sitemap.xml', `exatamente ${expectedSitemap.length} URLs públicas; lastmod ${site.contentUpdatedAt}; sem 404/não publicados`, `${responseMeasured(sitemap)} ${sitemapUrls.length} URL(s); lastmod ${[...new Set(sitemapDates)].join(', ') || 'ausente'}`, sitemapOk ? 'PASS' : 'FAIL', sitemap);
  const missingCatalogRoutes = expectedSitemap.filter((url) => !sitemapUrls.includes(url));
  if (sitemap.response?.status === 200 && missingCatalogRoutes.length > 0) {
    notices.push({
      target: targetLabel,
      type: 'STALE_DEPLOY',
      message: `Deploy target appears older than current catalog; run preview or await deploy. Rotas ausentes: ${missingCatalogRoutes.length}.`,
    });
  }

  const astroHref = extractAsset(root.body, /^\/_astro\//);
  if (!astroHref) {
    addResult(results, targetLabel, 'cache asset /_astro', 'asset real com max-age=31536000 + immutable', 'nenhum href /_astro encontrado no HTML', 'FAIL');
  } else {
    const asset = await get(new URL(astroHref, target.origin).href);
    const cache = asset.response?.headers.get('cache-control') ?? '';
    const ok = asset.response?.status === 200 && /max-age=31536000/i.test(cache) && /immutable/i.test(cache);
    addResult(results, targetLabel, 'cache asset /_astro', `GET ${astroHref}: max-age=31536000 + immutable`, `${responseMeasured(asset)} ${cache || 'Cache-Control ausente'}`, ok ? 'PASS' : 'FAIL', asset);
  }
  const publicAssetHref = extractAsset(root.body, /^\/(?!_astro\/)[^?]+\.(?:png|svg)(?:\?.*)?$/i);
  if (!publicAssetHref) {
    addResult(results, targetLabel, 'cache asset public', 'PNG/SVG real com max-age=86400 sem immutable', 'nenhum PNG/SVG público encontrado no HTML', 'FAIL');
  } else {
    const asset = await get(new URL(publicAssetHref, target.origin).href);
    const cache = asset.response?.headers.get('cache-control') ?? '';
    const ok = asset.response?.status === 200 && /max-age=86400/i.test(cache) && !/immutable/i.test(cache);
    addResult(results, targetLabel, 'cache asset public', `GET ${publicAssetHref}: max-age=86400 sem immutable`, `${responseMeasured(asset)} ${cache || 'Cache-Control ausente'}`, ok ? 'PASS' : 'FAIL', asset);
  }

  const hub = await pageFor('/modulos/');
  const hubLinks = [...hub.body.matchAll(/<a\b[^>]*\bhref\s*=\s*["'](\/modulos\/[^"'#?]+\/?)["']/gi)]
    .map((match) => match[1].endsWith('/') ? match[1] : `${match[1]}/`);
  const expectedLinks = new Set(publishedModules.map((module) => `/modulos/${module.slug}/`));
  const uniqueLinks = [...new Set(hubLinks)];
  const unknownLinks = uniqueLinks.filter((link) => !expectedLinks.has(link));
  const missingLinks = [...expectedLinks].filter((link) => !uniqueLinks.includes(link));
  const hubShapeOk = hub.response?.status === 200 && unknownLinks.length === 0 && missingLinks.length === 0;
  addResult(results, targetLabel, 'links de detalhe no hub', `${expectedLinks.size} links publicados, nenhum não publicado`, `${uniqueLinks.length} link(s); desconhecidos=${unknownLinks.length}; ausentes=${missingLinks.length}`, hubShapeOk ? 'PASS' : 'FAIL', hub);
  for (const link of uniqueLinks) {
    const entry = await get(routeUrl(target.origin, link));
    const ok = expectedLinks.has(link) && entry.response?.status === 200 && !responseLocation(entry);
    addResult(results, targetLabel, `hub link ${link}`, '200 direto', responseMeasured(entry), ok ? 'PASS' : 'FAIL', entry);
  }
}

async function verifyZoneRedirects(options, results, cache) {
  const official = new URL(site.url);
  const http = new URL(official);
  http.protocol = 'http:';
  const www = new URL(official);
  www.hostname = `www.${official.hostname}`;
  for (const [label, source, expected] of [
    ['redirect http → https', http.href, official.href],
    ['redirect www → apex', www.href, official.href],
  ]) {
    const entry = cache.has(source) ? await cache.get(source) : await request(source, options);
    cache.set(source, Promise.resolve(entry));
    const location = responseLocation(entry);
    let resolved = null;
    try { if (location) resolved = new URL(location, source).href; } catch { /* measured below */ }
    const ok = Boolean(entry.response && entry.response.status >= 300 && entry.response.status < 400 && resolved === expected);
    addResult(results, 'zona', label, `3xx para ${expected}`, responseMeasured(entry), ok ? 'PASS' : 'WARN', entry);
  }
}

function printReport(report) {
  if (report.options.json) {
    console.log(JSON.stringify(report, null, 2));
    return;
  }
  console.log(`SGS deploy verification — mode=${report.options.mode} — base=${report.options.base}`);
  for (const notice of report.notices) console.log(`AVISO DE PREFLIGHT [${notice.target}]: ${notice.message}`);
  console.log('target | checagem | esperado | medido | status');
  for (const result of report.results) {
    const fields = [result.target, result.check, result.expected, result.measured, result.status]
      .map((field) => String(field).replaceAll('|', '\\|').replaceAll('\n', ' '));
    console.log(fields.join(' | '));
  }
  console.log(`Resumo: ${report.summary.pass} PASS, ${report.summary.fail} FAIL, ${report.summary.warn} WARN, ${report.summary.info} INFO, ${report.summary.inconclusive} INCONCLUSIVO, ${report.summary.notExecuted} NÃO EXECUTADO.`);
}

async function main() {
  let options;
  try {
    options = parseArgs(process.argv.slice(2));
  } catch (error) {
    console.error(`${error.message}\n\n${HELP}`);
    process.exitCode = 2;
    return;
  }
  if (options.help) {
    console.log(HELP);
    return;
  }

  const results = [];
  const notices = [];
  const cache = new Map();
  for (const target of targetSpecs(options)) await verifyTarget(target, options, results, cache, notices);
  await verifyZoneRedirects(options, results, cache);
  if (!options.pages_dev) addResult(results, 'pages.dev apex', 'X-Robots-Tag em / e detalhe', 'noindex, nofollow', 'NÃO EXECUTADO — --pages-dev ausente', 'NÃO EXECUTADO');
  if (!options.preview) addResult(results, 'pages.dev preview', 'X-Robots-Tag em / e detalhe', 'noindex, nofollow', 'NÃO EXECUTADO — --preview ausente', 'NÃO EXECUTADO');

  const evaluated = applyResultPolicies(results, { strict: options.strict, requireComplete: options.requireComplete });
  const report = {
    generatedAt: new Date().toISOString(),
    options,
    catalog: { total: allModules.length, published: publishedModules.length, unpublished: UNPUBLISHED_ROUTES.length },
    notices,
    results: evaluated.results,
    summary: evaluated.summary,
  };
  printReport(report);
  process.exitCode = report.summary.exitCode;
}

await main();
