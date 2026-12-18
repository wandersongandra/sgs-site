import { readFile } from 'node:fs/promises';

const mode = process.argv[2] === 'index' ? 'index' : 'noindex';
const [html, notFound, headers, robots, sitemap] = await Promise.all([
  readFile('dist/index.html', 'utf8'),
  readFile('dist/404.html', 'utf8'),
  readFile('dist/_headers', 'utf8'),
  readFile('dist/robots.txt', 'utf8'),
  readFile('dist/sitemap.xml', 'utf8'),
]);
const robotsMeta = html.match(/<meta name="robots" content="([^"]+)"/i)?.[1];
const notFoundRobotsMeta = notFound.match(/<meta name="robots" content="([^"]+)"/i)?.[1];
const expectedMeta = mode === 'index' ? 'index, follow' : 'noindex, nofollow';
const expectedHeader = mode === 'index' ? !headers.includes('X-Robots-Tag: noindex') : headers.includes('X-Robots-Tag: noindex, nofollow');
const expectedRobots = mode === 'index' ? robots.includes('Allow: /') && robots.includes('Sitemap: https://sgsseguranca.com.br/sitemap.xml') : robots.includes('Disallow: /');
const expectedSitemap = sitemap.includes('<loc>https://sgsseguranca.com.br/</loc>');

if (robotsMeta !== expectedMeta || notFoundRobotsMeta !== 'noindex, nofollow' || !expectedHeader || !expectedRobots || !expectedSitemap) {
  console.error(JSON.stringify({ mode, robotsMeta, expectedMeta, notFoundRobotsMeta, expectedHeader, expectedRobots, expectedSitemap }, null, 2));
  process.exitCode = 1;
} else {
  console.log(`qa-indexing: ${mode} output passed`);
}
