import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';

const base = process.env.QA_BASE || 'http://127.0.0.1:4331';
const executablePath = process.env.CHROMIUM_PATH || undefined;
const browser = await chromium.launch({headless:true, executablePath});
const pages = ['/', '/plataforma/', '/seguranca-e-privacidade/', '/governanca-documental/', '/faq/', '/contato/', '/demonstracao/', '/privacidade/', '/termos/', '/cookies/', '/modulos/', ...['apr','pt','arr','dds','did','checklists','nao-conformidades','rdo','treinamentos','exames-ocupacionais','epi','documentos'].map(slug=>'/modulos/'+slug+'/')];
const issues = [];
let visits = 0;
try {
  for (const width of [320, 1440]) {
    const context = await browser.newContext({viewport:{width,height:860}, reducedMotion:'reduce'});
    // Surface contract only: no outbound traffic and no real Turnstile/Resend.
    await context.route('**/*', route => {
      const origin = new URL(route.request().url()).origin;
      if (origin===base && route.request().method()==='GET') return route.continue();
      return route.abort();
    });
    const page = await context.newPage();
    page.on('pageerror', err => issues.push(err.message));
    page.on('console', msg => { if (/violates.*content security policy|refused to (?:execute|apply|load)/i.test(msg.text())) issues.push(msg.text()); });
    for (const path of pages) {
      assert.equal((await page.goto(base+path)).status(), 200,path);
      assert.equal(await page.getByRole('heading',{level:1}).count(),1,path);
      assert.ok(await page.locator('main').isVisible(),path);
      const size=await page.evaluate(()=>[document.documentElement.scrollWidth,window.innerWidth]);
      assert.ok(size[0]<=size[1]+1,`${width}${path}: ${size}`);
      visits++;
      if (['/','/modulos/apr/','/demonstracao/'].includes(path)) {
        const {violations} = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();
        for(const issue of violations) issues.push(`${width} ${path}: ${issue.id} ${issue.nodes.map(node => node.target.join(' ')).join(', ')}`);
      }
    }
    assert.equal((await page.goto(base+'/rota-ausente-para-qa/')).status(),404);
    await context.close();
  }
  const noJs = await browser.newContext({javaScriptEnabled:false, viewport:{width:390,height:850}});
  const page = await noJs.newPage();
  await page.goto(base+'/');
  assert.ok(await page.getByRole('heading',{level:1}).isVisible());
  await page.goto(base+'/modulos/apr/');
  assert.ok(await page.getByRole('heading',{name:'Como a equipe usa'}).isVisible());
  await page.goto(base+'/demonstracao/');
  assert.ok(await page.getByRole('link',{name:'Conversar no WhatsApp'}).isVisible());
  await noJs.close();
  const active=await browser.newContext({viewport:{width:320,height:850}});
  let sent=0;
  await active.route('https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit',route=>route.fulfill({contentType:'application/javascript',body:'window.turnstile={render(node,opts){node.dataset.mockSize=opts.size;opts.callback("mock-token");return "mock-widget";},reset(){}};'}));
  await active.route('**/api/lead',async route=>{
    sent++;
    assert.equal(route.request().postDataJSON().token,'mock-token');
    assert.equal(route.request().postDataJSON().privacyAcknowledged,true);
    await route.fulfill({contentType:'application/json',body:JSON.stringify({ok:true,code:'accepted'})});
  });
  const formPage=await active.newPage();
  await formPage.addInitScript(() => {
    window.sgsCspIssues = [];
    document.addEventListener('securitypolicyviolation', event => window.sgsCspIssues.push(event.violatedDirective));
  });
  await formPage.goto(base+'/demonstracao/');
  const submit=formPage.getByRole('button',{name:'Enviar pedido'});
  await submit.waitFor();
  assert.equal(await formPage.locator('[data-turnstile-widget]').getAttribute('data-mock-size'),'compact');
  await formPage.getByLabel('Nome (obrigatório)').fill('Pessoa Sintética');
  await formPage.getByLabel('Empresa (obrigatório)').fill('Empresa de testes');
  await formPage.getByLabel('E-mail (obrigatório)').fill('demo@example.test');
  await formPage.getByRole('checkbox',{name:/Li e aceito/}).check();
  await submit.click();
  await formPage.getByText('Seu pedido foi aceito para encaminhamento.',{exact:false}).waitFor();
  assert.equal(sent,1);
  assert.ok(await submit.isDisabled());
  assert.deepEqual(await formPage.evaluate(()=>window.sgsCspIssues),[]);
  await active.close();
  assert.deepEqual(issues,[]);
  console.log(`Chromium: ${visits} páginas/viewport, 2 respostas 404, navegação sem JS, axe amostrado e formulário simulado.`);
} finally {await browser.close();}
