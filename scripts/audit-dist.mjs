import { readdir, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { parse } from 'parse5';
import { SITE_ORIGIN } from '../src/config/origin.mjs';

const root = 'dist';
const indexable = process.env.PUBLIC_INDEXABLE === 'true';
async function files(dir) {
  return (await Promise.all((await readdir(dir,{withFileTypes:true})).map(x => x.isDirectory() ? files(join(dir,x.name)) : join(dir,x.name)))).flat();
}
const get = (node,key) => node.attrs?.find(attr=>attr.name===key)?.value;
function nodes(node, hidden=false) {
  const off = hidden || get(node,'aria-hidden') === 'true';
  return [{node,off}, ...(node.childNodes??[]).flatMap(child=>nodes(child,off))];
}
function value(node) {
  return node.nodeName==='#text' ? node.value : (node.childNodes??[]).map(value).join('');
}
const all = new Set((await files(root)).map(file=>'/'+relative(root,file)));
const htmls = [...all].filter(p => p.endsWith('.html'));
const documents = new Map();
const errors = [];
const titles = new Set(), descriptions = new Set();
let heuristicTitles = 0, heuristicDescriptions = 0, linkCount = 0, schemaCount = 0;
function check(ok, line) { if(!ok) errors.push(line); }
for (const file of htmls) {
  const html = await readFile(root+file,'utf8');
  const route = file.endsWith('/index.html') ? file.slice(0,-10) : file;
  const items = nodes(parse(html));
  documents.set(route,{items,html,route});
}
const counts = {pages:0,modules:0};
const origin = new URL(SITE_ORIGIN).origin;
const og = ['og:title','og:description','og:url','og:image','og:locale'];

for(const {items,route} of documents.values()) {
  const notFound = route === '/404.html';
  const page = items.map(({node})=>node);
  check(!page.some(n=>get(n,'style')!==undefined), `${route}: atributo style inline`);
  const meta = key => get(page.find(n=>n.tagName==='meta' && (get(n,'name')===key || get(n,'property')===key))??{},'content');
  const canon = get(page.find(n=>n.tagName==='link' && get(n,'rel')==='canonical')??{},'href');
  const title = value(page.find(n=>n.tagName==='title')??{}).trim();
  const description = meta('description');
  check(title && !titles.has(title), `${route}: title vazio ou duplicado`); titles.add(title);
  check(description && !descriptions.has(description), `${route}: descrição vazia ou duplicada`); descriptions.add(description);
  if (!notFound) {
    if(title.length>=50&&title.length<=60) heuristicTitles++;
    if(description?.length>=140 && description.length<=160) heuristicDescriptions++;
    counts.pages++;
    if(route.startsWith('/modulos/') && route!=='/modulos/') counts.modules++;
  }
  check(canon===origin+(notFound?'/404':route),`${route}: canonical divergente`);
  check(meta('robots')===(indexable&&!notFound?'index, follow':'noindex, nofollow'),`${route}: meta robots incorreta`);
  check(og.every(key=>meta(key)),`${route}: OG incompleto`);
  check(meta('og:locale')==='pt_BR'&&meta('og:url')===canon,`${route}: OG locale/URL incoerente`);
  if(meta('og:image')) {
    try {
      const img=new URL(meta('og:image'));
      check(img.origin===origin&&all.has(img.pathname),`${route}: OG aponta para imagem ausente`);
    } catch { check(false,`${route}: OG image não absoluta`); }
  }

  const heads=items.filter(e=>!e.off&&/^h[1-6]$/.test(e.node.tagName??'')).map(e=>Number(e.node.tagName[1]));
  check(heads.filter(n=>n===1).length===1,`${route}: quantidade inválida de H1`);
  let prev=0;
  for (const n of heads) {
    check(n<=prev+1,`${route}: hierarquia H${prev} → H${n}`);
    prev=n;
  }

  for (const n of page.filter(n=>n.tagName==='a'&&n.namespaceURI==='http://www.w3.org/1999/xhtml')) {
    const href=get(n,'href');
    if(!href) continue;
    let dest; try {dest=new URL(href,origin+route)} catch {check(false,`${route}: URL inválida`);continue;}
    if(dest.origin!==origin) {
      check(['https:','mailto:','tel:'].includes(dest.protocol),`${route}: protocolo externo fora da política`);
      continue;
    }
    linkCount++;
    const target = documents.get(dest.pathname);
    const normalized = dest.pathname.endsWith('/') ? undefined : documents.get(dest.pathname+'/');
    check(target||normalized||all.has(dest.pathname),`${route}: link interno quebrado ${href}`);
    if(dest.hash && (target||normalized)) {
      const id=decodeURIComponent(dest.hash.slice(1));
      check((target||normalized).items.some(({node})=>get(node,'id')===id),`${route}: destino de âncora ausente ${href}`);
    }
  }
  for(const img of page.filter(n=>n.tagName==='img')) {
    check(Number(get(img,'width'))>0&&Number(get(img,'height'))>0,`${route}: IMG sem dimensões`);
    const src=new URL(get(img,'src')??'/',origin+route);
    check(src.origin!==origin || all.has(src.pathname),`${route}: imagem local ausente`);
    if(get(img,'fetchpriority')==='high') check(route==='/',
      `${route}: prioridade alta fora do hero`);
  }
  for(const n of page.filter(n=>n.tagName==='script'&&get(n,'type')==='application/ld+json')) {
    schemaCount++;
    const raw=value(n);
    check(!raw.includes('<'),`${route}: JSON-LD contém markup não escapado`);
    try {
      const json=JSON.parse(raw);
      function visit(entry) {
        if(!entry||typeof entry!=='object') return;
        check(!('aggregateRating' in entry)&&!('price' in entry)&&!('priceCurrency' in entry),`${route}: nota ou preço no JSON-LD`);
        if(entry['@type']==='FAQPage') {
          check(route==='/faq/' && Array.isArray(entry.mainEntity),`${route}: FAQPage sem conteúdo correspondente`);
          for (const item of entry.mainEntity??[]) {
            check(page.some(x=>x.tagName==='summary' && value(x).trim()===item.name),`${route}: pergunta do schema não aparece no HTML`);
            check(page.some(x=>x.tagName==='p' && value(x).trim()===item.acceptedAnswer?.text),`${route}: resposta do schema não aparece no HTML`);
          }
        }
        for(const child of Object.values(entry)) visit(child);
      }
      visit(json);
    } catch {check(false,`${route}: JSON-LD inválido`);}
  }
}
const locs = xml => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
const sitemap=await readFile(root+'/sitemap.xml','utf8');
const sitemapIndex=await readFile(root+'/sitemap-index.xml','utf8');
const expected=indexable?[...documents.keys()].filter(x=>x!=='/404.html').map(x=>origin+x):[];
check(counts.pages===23&&counts.modules===12,'Esperado inventário de 23 páginas comerciais / 12 módulos.');
check(documents.has('/404.html'),'404.html ausente.');
check(JSON.stringify(locs(sitemap).sort())===JSON.stringify(expected.sort()),'Sitemap diverge do inventário indexável.');
check(JSON.stringify(locs(sitemapIndex))===JSON.stringify(indexable?[origin+'/sitemap.xml']:[]),'Índice de sitemap divergente.');
const headers=(await readFile(root+'/_headers','utf8')).trimEnd().split('\n');
const maxLine=Math.max(...headers.map(x=>x.length));
const rules=headers.filter(x=>!x.startsWith(' ')).length;
const csp=headers.find(x=>x.startsWith('  Content-Security-Policy: '))?.trim().slice('Content-Security-Policy: '.length)??'';
const directives=new Map(csp.split('; ').map(line=>{
  const [name,...args]=line.split(' ');
  return [name,args.join(' ')];
}));
for(const [key,expectedValue] of Object.entries({'default-src':"'self'",'base-uri':"'self'",'object-src':"'none'",'frame-ancestors':"'none'",'form-action':"'self'",'font-src':"'self'",'style-src':"'self'",'style-src-attr':"'none'"})) {
  check(directives.get(key)===expectedValue,'Diretiva CSP incorreta: '+key);
}
check(directives.has('upgrade-insecure-requests'),'CSP sem upgrade-insecure-requests.');
check(!/unsafe-inline|unsafe-eval/.test(directives.get('script-src')??''),'Script CSP permite código inline inseguro.');
for(const [name,args] of directives) {
  const challenge=args.includes('https://challenges.cloudflare.com');
  check(challenge===['script-src','frame-src','connect-src'].includes(name),'Turnstile CSP divergente: '+name);
  check(!args.split(' ').some(x=>x==='*'||x==='https:'),'Wildcard/esquema amplo: '+name);
}
check(maxLine<1500&&rules<=100,'Orçamento de _headers estourado.');
check(headers.includes('  Strict-Transport-Security: max-age=63072000; includeSubDomains; preload'),'HSTS divergente.');
for(const route of ['/_astro/*','/fonts/*']) check(headers[headers.indexOf(route)+1]==='  Cache-Control: public, max-age=31536000, immutable','Cache divergente: '+route);
const globalHeaders=headers.slice(1,headers.findIndex((x,i)=>i>0&&!x.startsWith(' ')));
check(globalHeaders.includes('  X-Robots-Tag: noindex, nofollow')===!indexable,'Header noindex global divergente.');
if(indexable) for(const route of ['/404','/404.html','/api/*']) check(headers[headers.indexOf(route)+1]==='  X-Robots-Tag: noindex, nofollow','Noindex dirigido ausente: '+route);
if(errors.length) {
  console.error(errors.join('\n'));
  process.exitCode=1;
} else {
  console.log(`audit-dist OK: ${counts.pages} páginas comerciais, ${counts.modules} módulos, 1 página 404, ${linkCount} links internos e ${schemaCount} blocos JSON-LD.`);
  console.log(`Indexáveis: ${expected.length}; _headers: ${rules} regras, maior linha com ${maxLine} caracteres.`);
  console.log(`Faixas editoriais indicativas: title 50–60 em ${heuristicTitles}/${counts.pages}; description 140–160 em ${heuristicDescriptions}/${counts.pages}. Zero duplicados.`);
}
