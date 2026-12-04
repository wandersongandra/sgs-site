import test from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

const origin = 'https://sgsseguranca.com.br';
const indexable = process.env.PUBLIC_INDEXABLE === 'true';
const routes = ['', 'plataforma/', 'seguranca-e-privacidade/', 'governanca-documental/', 'faq/', 'demonstracao/', 'contato/', 'privacidade/', 'termos/', 'cookies/', 'modulos/'];
const moduleSlugs=['apr','pt','arr','dds','did','checklists','nao-conformidades','rdo','treinamentos','exames-ocupacionais','epi','documentos'];
const all = routes.concat(moduleSlugs.map(slug => 'modulos/'+slug+'/'));
const html = route => readFile(join('dist',route,'index.html'),'utf8');
const headers = await readFile('dist/_headers','utf8');
const robots = await readFile('dist/robots.txt','utf8');
const sitemap = await readFile('dist/sitemap.xml','utf8');
const sha = value => `'sha256-${createHash('sha256').update(value).digest('base64')}'`;

test('23 páginas comerciais, 12 módulos e 404 real, todos com SEO coerente',async () => {
  assert.equal((await readdir('dist/modulos',{withFileTypes:true})).filter(file=>file.isDirectory()).length,12);
  const titles=new Set();
  for (const route of all) {
    const source=await html(route);
    assert.ok(source.includes(`rel="canonical" href="${origin}/${route}"`),route);
    assert.equal((source.match(/<h1\b/g)??[]).length,1,route);
    assert.ok(source.includes(indexable?'name="robots" content="index, follow"':'name="robots" content="noindex, nofollow"'),route);
    const title=source.match(/<title>([^<]+)<\/title>/)?.[1];
    assert.ok(title&&!titles.has(title),route);
    titles.add(title);
    for (const [,payload] of source.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)) assert.doesNotThrow(()=>JSON.parse(payload));
    for (const [,href] of source.matchAll(/href="(\/(?!\/)[^"#]*)(?:#[^"]*)?"/g)) {
      if (href === '/' || href.endsWith('/')) assert.ok(all.includes(href.slice(1)),`${route}: link não previsto ${href}`);
    }
  }
  const notFound=await readFile('dist/404.html','utf8');
  assert.match(notFound,/name="robots" content="noindex/);
  assert.match(robots,indexable?/Allow: \/\n/:/Disallow: \/\n/);
  assert.equal((sitemap.match(/<loc>/g)??[]).length,indexable?all.length:0);
  assert.doesNotMatch(sitemap,/404|pages\.dev|\/api\//);
  assert.match(headers,/X-Robots-Tag: noindex, nofollow/);
});

test('CSP cobre scripts e estilos inline em todas as rotas estáticas',async () => {
  for (const source of [...await Promise.all(all.map(html)), await readFile('dist/404.html','utf8')]) {
    for (const [,attrs,body] of source.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
      if (!/\bsrc\s*=|application\/ld\+json/.test(attrs)) assert.ok(headers.includes(sha(body)));
    }
    for (const [,body] of source.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)) assert.ok(headers.includes(sha(body)));
  }
  assert.doesNotMatch(headers,/script-src[^;]*(?:unsafe-inline|unsafe-eval)/);
  assert.ok(headers.split('\n').every(line=>line.length<1500));
  const api=JSON.parse(await readFile('dist/_routes.json','utf8'));
  assert.deepEqual(api.include,['/api/lead']);
  assert.match(headers,/frame-src https:\/\/challenges.cloudflare.com/);
});

test('home descreve o trabalho sem inventar métricas, exemplos de clientes ou capacidades',async () => {
  const source=await html('');
  assert.match(source,/Controle a operação de SST\./);
  assert.match(source,/Tela real do SGS · dados fictícios/);
  assert.match(source,/sgs-did-desktop\.webp/);
  assert.match(source,/sgs-did-celular\.webp/);
  assert.doesNotMatch(source,/data-workflow-panel/);
  assert.doesNotMatch(source,/data-hero-stage|data-sophie-chat|data-kpi|dia conformidade.*%/i);
  assert.match(source,/Análise de Risco Rápida/);
  assert.match(source,/desativada por padrão/);
  assert.doesNotMatch(source,/APRs? de altura.{0,64}pendentes|checklists e não conformidades\s*<\/span>/i);
  const demo=await html('demonstracao/');
  assert.match(demo,/Conversar no WhatsApp/);
  assert.equal(demo.includes('data-lead-form'),Boolean(process.env.PUBLIC_TURNSTILE_SITE_KEY));
});
