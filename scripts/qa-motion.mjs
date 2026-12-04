/** Smoke atual de navegação: execute contra o build local com os headers aplicados. */
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';

const base = process.env.QA_BASE || 'http://127.0.0.1:4331';
const out = 'qa/business';
await mkdir(out, {recursive:true});
const browser = await chromium.launch({headless:true, executablePath:process.env.CHROMIUM_PATH||undefined});
try {
 for (const [width, height] of [[360,900],[768,950],[1024,850],[1440,960]]) {
   const context=await browser.newContext({viewport:{width,height}});
   const page=await context.newPage();
   const errors=[];
   page.on('pageerror', error=>errors.push(error.message));
   await page.addInitScript(() => {
     window.sgsCspIssues = [];
     document.addEventListener('securitypolicyviolation', event=>window.sgsCspIssues.push(event.violatedDirective));
   });
   await page.goto(base+'/');
   await page.locator('html.tabs-ready.nav-enhanced').waitFor();
   await page.keyboard.press('Tab');
   assert.ok(await page.getByRole('link',{name:'Ir para o conteúdo'}).evaluate(link=>link===document.activeElement));
   await page.keyboard.press('Enter');
   await page.waitForFunction(()=>document.activeElement===document.querySelector('main'));
   if (width<=800) {
     const menu=page.getByRole('button',{name:'Abrir menu'});
     await menu.click();
     assert.equal(await page.getByRole('button',{name:'Fechar menu'}).getAttribute('aria-expanded'),'true');
     await page.keyboard.press('Escape');
     assert.equal(await menu.getAttribute('aria-expanded'),'false');
     assert.ok(await menu.evaluate(el=>el===document.activeElement));
   }
   const modulesLink=page.locator('[data-nav-link][href="#modulos"]');
   if (width<=800) await page.getByRole('button',{name:'Abrir menu'}).click();
   await modulesLink.click();
   await page.waitForFunction(()=>location.hash==='#modulos' && document.activeElement?.id==='modulos');
   const first=page.getByRole('tab',{name:'Campo e operação'});
   await first.focus();
   await page.keyboard.press('ArrowRight');
   const next=page.getByRole('tab',{name:'Gestão e conformidade'});
   assert.equal(await next.getAttribute('aria-selected'),'true');
   assert.ok(await next.evaluate(el=>el===document.activeElement));
   assert.equal(await page.getByRole('tabpanel').count(),1);
   await page.keyboard.press('End');
   assert.equal(await page.getByRole('tab',{name:'Relatórios e indicadores'}).getAttribute('aria-selected'),'true');
   await page.keyboard.press('Home');
   assert.equal(await first.getAttribute('aria-selected'),'true');
   await page.goto(base+'/');
   await page.locator('html.tabs-ready').waitFor();
   await page.evaluate(()=>document.fonts.ready);
   const drawing = page.locator('.plate__drawing');
   await drawing.evaluate(image => image.decode());
   assert.ok(await drawing.evaluate(image => image.naturalWidth > 0));
   assert.equal(await page.locator('.opening__actions .btn').getAttribute('href'), '/demonstracao/');
   await page.screenshot({path:`${out}/SGS-Home-${width}.png`});
   if (width === 1440) {
     const story = page.locator('#jornada');
     await story.screenshot({path:`${out}/SGS-Fluxo.png`});
     await page.locator('#modulos').screenshot({path:`${out}/SGS-Catalogo.png`});
     await story.getByRole('link',{name:'Checklists'}).click();
     await page.waitForURL('**/modulos/checklists/');
     assert.ok(await page.getByRole('heading',{level:1}).isVisible());
   }
   await page.goto(base+'/modulos/');
   await page.evaluate(()=>document.fonts.ready);
   await page.screenshot({path:`${out}/SGS-Modulos-${width}.png`});
   if(width===1440) {
     await page.goto(base+'/demonstracao/');
     await page.evaluate(()=>document.fonts.ready);
     await page.screenshot({path:`${out}/SGS-Demonstracao-${width}.png`});
   }
   await page.goto(base+'/');
   await page.locator('html.tabs-ready').waitFor();
   const [overflow, analysis, csp] = await Promise.all([
     page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+1),
     new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze(),
     page.evaluate(()=>window.sgsCspIssues),
   ]);
   assert.equal(overflow,false,`${width}: overflow`);
   assert.deepEqual(errors,[]);
   assert.deepEqual(csp,[]);
   assert.deepEqual(analysis.violations.map(x=>[x.id,x.nodes.map(n=>n.target)]),[]);
   await context.close();
 }
 const noJs=await browser.newContext({javaScriptEnabled:false,viewport:{width:360,height:800},reducedMotion:'reduce'});
 const p=await noJs.newPage();
 await p.goto(base+'/');
 assert.ok(await p.getByRole('heading',{name:'A rotina de SST, do campo à gestão.'}).isVisible());
 assert.ok(await p.getByRole('navigation',{name:'Navegação principal'}).getByRole('link',{name:'Visão geral'}).isVisible());
 assert.equal(await p.locator('[data-mod-panel]:visible').count(),5);
 assert.ok(await p.getByRole('heading',{name:'Da inspeção à ação corretiva.'}).isVisible());
 await noJs.close();
 const reduced=await browser.newContext({reducedMotion:'reduce',viewport:{width:1440,height:900}});
 const reducedPage=await reduced.newPage();
 await reducedPage.goto(base+'/');
 await reducedPage.getByRole('link',{name:'Módulos',exact:true}).first().click();
 await reducedPage.waitForFunction(()=>document.activeElement?.id==='modulos');
 const tab=reducedPage.getByRole('tab',{name:'Saúde ocupacional'});
 await tab.click();
 assert.equal(await tab.getAttribute('aria-selected'),'true');
 assert.equal(await reducedPage.getByRole('tabpanel').evaluate(x=>x.style.opacity),'');
 await reduced.close();
 console.log('Navegação, foco, abas, axe e ausência de overflow em 360 / 768 / 1024 / 1440 px. Modos sem JS e com movimento reduzido conferidos.');
} finally { await browser.close(); }
