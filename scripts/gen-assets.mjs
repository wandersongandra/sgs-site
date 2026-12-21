import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
const font = 'data:font/woff2;base64,' + readFileSync('node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2').toString('base64');
const mark = readFileSync('public/logo-sgs-mark.svg','utf8');
const documentImage = 'data:image/png;base64,' + readFileSync('public/pt-template-final-pagina-1.png').toString('base64');
const b = await chromium.launch(); const p = await b.newPage();
const ff = `@font-face{font-family:A;src:url(${font}) format('woff2');font-weight:200 800}*{margin:0;box-sizing:border-box}body{font-family:A}`;
await p.setViewportSize({width:1200,height:630});
await p.setContent(`<style>${ff}
.o{width:1200px;height:630px;background:#1D5B8D;color:#fff;padding:64px 76px;display:flex;align-items:center;gap:56px;position:relative;overflow:hidden}
.o::after{content:"";position:absolute;left:0;right:0;bottom:0;height:14px;background:#0D3457}
.b{display:flex;align-items:center;gap:26px}.m{width:92px;height:92px;background:#fff;border-radius:2px;display:grid;place-items:center}.m svg{width:68px;height:68px}
.copy{flex:1;display:flex;flex-direction:column;gap:24px}.n{font-size:42px;font-weight:750;letter-spacing:-0.02em}
h1{font-size:62px;line-height:1.04;font-weight:780;letter-spacing:-0.03em;max-width:13ch}.u{font-size:24px;opacity:.88;font-weight:500}.d{width:240px;height:500px;object-fit:cover;object-position:top;background:#fff;border:8px solid #fff}</style>
<div class="o"><div class="copy"><div class="b"><div class="m">${mark}</div><div class="n">SGS Segurança</div></div>
<h1>PT com treinamento vencido não é aprovada.</h1><div class="u">Documento com dados fictícios · APR · PT · Checklists</div></div><img class="d" src="${documentImage}" alt=""></div>`);
await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
await p.screenshot({path:'public/og-image.png'});
for (const [s,name,pad] of [[180,'apple-touch-icon.png',22],[192,'icon-192.png',22],[512,'icon-512.png',60],[32,'favicon-32.png',2]]){
  await p.setViewportSize({width:s,height:s});
  await p.setContent(`<style>*{margin:0}body{width:${s}px;height:${s}px;background:#fff;display:grid;place-items:center}svg{width:${s-pad*2}px;height:${s-pad*2}px}</style>${mark}`);
  await p.screenshot({path:'public/'+name, omitBackground:false});
}
await b.close();
