// @ts-check
import { defineConfig } from 'astro/config';
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { edgePolicy, site } from './src/data/site.ts';
import { allModules, assertPublicationInvariant, publishedModules } from './src/data/modules.ts';
import { validateModulePages } from './scripts/module-quality.mjs';

const SITE = site.url;
assertPublicationInvariant(allModules);
const PUBLIC_ROUTES = [
  '/',
  '/modulos/',
  ...publishedModules.map((module) => `/modulos/${module.slug}/`),
  '/privacidade/',
  '/termos/',
];
/**
 * A indexação é opt-in e falha fechada em previews do Cloudflare Pages.
 * Assim, uma variável de produção herdada por um deploy de branch não libera
 * acidentalmente a prévia para rastreamento.
 */
const PUBLIC_INDEXABLE = process.env.PUBLIC_INDEXABLE === 'true';
const isCloudflarePages = process.env.CF_PAGES === '1' || process.env.CF_PAGES === 'true';
const pagesBranch = process.env.CF_PAGES_BRANCH?.trim();
const isCloudflarePreview = isCloudflarePages && pagesBranch !== 'main';
const INDEXABLE = PUBLIC_INDEXABLE && !isCloudflarePreview;

/** @param {string} directory @returns {Promise<string[]>} */
async function htmlFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...(await htmlFiles(entryPath)));
    else if (entry.isFile() && entry.name.endsWith('.html')) files.push(entryPath);
  }
  return files.sort();
}

/** Gera _headers (CSP com hash dos scripts inline), robots.txt e sitemap.xml depois do build. */
function prodFiles() {
  return {
    name: 'sgs-prod-files',
    hooks: {
      /** @param {{ dir: URL }} params */
      'astro:build:done': async ({ dir }) => {
        const out = fileURLToPath(dir);
        if (publishedModules.length !== 7 || publishedModules.some((module) => !module.page)) {
          throw new Error('Onda 2 exige exatamente sete módulos publicados, todos com conteúdo de detalhe.');
        }
        const detailPages = await Promise.all(publishedModules.map(async (module) => ({
          slug: module.slug,
          html: await readFile(path.join(out, 'modulos', module.slug, 'index.html'), 'utf8'),
          summary: module.shortSummary,
        })));
        validateModulePages({ pages: detailPages });
        const hashes = new Set();
        for (const page of await htmlFiles(out)) {
          const html = await readFile(page, 'utf8');
          for (const m of html.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*application\/ld\+json)[^>]*>([\s\S]*?)<\/script>/g)) {
            hashes.add(`'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`);
          }
        }
        const csp = [
          "default-src 'self'",
          `script-src 'self' ${[...hashes].join(' ')}`,
          "style-src 'self' 'unsafe-inline'",
          "img-src 'self' data:",
          "font-src 'self'",
          "connect-src 'self'",
          "manifest-src 'self'",
          "object-src 'none'",
          "base-uri 'self'",
          "form-action 'none'",
          "frame-ancestors 'none'",
        ].join('; ');
        const sitemapUrls = PUBLIC_ROUTES.map((route) => `  <url><loc>${SITE}${route}</loc><lastmod>${site.contentUpdatedAt}</lastmod></url>`).join('\n');
        const headers = `/*
  Content-Security-Policy: ${csp}
  Strict-Transport-Security: ${edgePolicy.hsts.value}
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
  Cross-Origin-Opener-Policy: same-origin
  Cross-Origin-Resource-Policy: same-origin
  X-Permitted-Cross-Domain-Policies: none
${INDEXABLE ? '' : '  X-Robots-Tag: noindex, nofollow\n'}
/_astro/*
  Cache-Control: public, max-age=31536000, immutable

/*.png
  Cache-Control: public, max-age=86400

/*.svg
  Cache-Control: public, max-age=86400

https://:project.pages.dev/*
  ! X-Robots-Tag
  X-Robots-Tag: noindex, nofollow

https://:version.:project.pages.dev/*
  ! X-Robots-Tag
  X-Robots-Tag: noindex, nofollow
`;
        await writeFile(path.join(out, '_headers'), headers);
        await writeFile(
          path.join(out, 'robots.txt'),
          INDEXABLE ? `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n` : 'User-agent: *\nDisallow: /\n',
        );
        await writeFile(
          path.join(out, 'sitemap.xml'),
          `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls}\n</urlset>\n`,
        );
      },
    },
  };
}

export default defineConfig({
  site: SITE,
  compressHTML: true,
  build: { inlineStylesheets: 'auto' },
  // Sem data: URIs (fontes/imagens) para manter a CSP estrita
  vite: { build: { assetsInlineLimit: 0 } },
  integrations: [prodFiles()],
});
