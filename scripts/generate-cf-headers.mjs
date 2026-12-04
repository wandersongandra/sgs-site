import { readdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve, join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';
import { contentSecurityPolicy, staticHeaders } from '../src/config/security.mjs';
import { SITE_ORIGIN } from '../src/config/origin.mjs';

const hash = content => `'sha256-${createHash('sha256').update(content).digest('base64')}'`;
async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  return (await Promise.all(entries.map(file => file.isDirectory() ? walk(join(dir,file.name)) : join(dir,file.name)))).flat();
}

export async function generateCfHeaders(dir, indexable) {
  const files = (await walk(dir)).filter(file => file.endsWith('.html')).sort();
  const routes = [];
  const scripts = new Set(), styles = new Set();
  if (!files.length) throw new Error('Build sem HTML.');
  for (const file of files) {
    const html = await readFile(file,'utf8');
    for (const [,attrs,value] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)) {
      if (!/(?:^|\s)src\s*=/i.test(attrs) && !/(?:^|\s)type\s*=\s*["']application\/ld\+json["']/i.test(attrs)) scripts.add(hash(value));
    }
    for (const [,value] of html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style\s*>/gi)) styles.add(hash(value));
    if (!relative(dir,file).includes('404') && indexable) {
      const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
      if (!canonical || new URL(canonical).origin !== SITE_ORIGIN) throw new Error('Canonical ausente ou fora do site: ' + file);
      if (/name="robots" content="noindex/i.test(html)) continue;
      routes.push(canonical);
    }
  }
  if (new Set(routes).size !== routes.length) throw new Error('Canonicals duplicados no sitemap');
  const headerRows = ['/*', '  Content-Security-Policy: ' + contentSecurityPolicy([...scripts].sort(), [...styles].sort()),
    ...Object.entries(staticHeaders).map(([key,value]) => `  ${key}: ${value}`)];
  if (!indexable) headerRows.push('  X-Robots-Tag: noindex, nofollow');
  else headerRows.push('/404', '  X-Robots-Tag: noindex, nofollow','/404.html','  X-Robots-Tag: noindex, nofollow', '/api/*','  X-Robots-Tag: noindex, nofollow');
  headerRows.push('/_astro/*','  Cache-Control: public, max-age=31536000, immutable',
    '/fonts/*','  Cache-Control: public, max-age=31536000, immutable',
    '/images/*','  Cache-Control: public, max-age=86400');
  if (headerRows.some(row => row.length >= 1500)) throw new Error('Orçamento interno de 1500 caracteres por linha de _headers.');
  if (headerRows.filter(row => !row.startsWith(' ')).length > 100) throw new Error('Mais de 100 regras em _headers.');
  await writeFile(join(dir,'_headers'),headerRows.join('\n') + '\n');
  await writeFile(join(dir,'robots.txt'),indexable ? `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${SITE_ORIGIN}/sitemap-index.xml\n` : 'User-agent: *\nDisallow: /\n');
  await writeFile(join(dir,'sitemap-index.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${indexable ? `  <sitemap><loc>${SITE_ORIGIN}/sitemap.xml</loc></sitemap>\n` : ''}</sitemapindex>\n`);
  await writeFile(join(dir,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes.map(url => `  <url><loc>${url}</loc></url>`).join('\n')}\n</urlset>\n`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  await generateCfHeaders(resolve(process.argv[2] || 'dist'), process.env.PUBLIC_INDEXABLE === 'true');
}
