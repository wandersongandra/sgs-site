// QA do redesign: screenshots, axe, erros de console, overflow horizontal.
// Uso: QA_BASE=https://... QA_OUT=shots node scripts/qa-redesign.mjs
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import { mkdir, writeFile } from 'node:fs/promises';

const BASE = process.env.QA_BASE || 'http://127.0.0.1:4331/';
const OUT = process.env.QA_OUT || 'shots';
const TAG = process.env.QA_TAG || 'local';
await mkdir(OUT, { recursive: true });
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const report = {};
const views = [
  { name: 'mobile', width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  { name: 'desktop', width: 1440, height: 900, deviceScaleFactor: 1 },
];
for (const v of views) {
  const ctx = await browser.newContext({ viewport: { width: v.width, height: v.height }, isMobile: !!v.isMobile, hasTouch: !!v.hasTouch, deviceScaleFactor: v.deviceScaleFactor });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('requestfailed', (r) => errors.push('requestfailed: ' + r.url()));
  const res = await page.goto(BASE, { waitUntil: 'networkidle' });
  const headers = res ? res.headers() : {};
  await page.waitForTimeout(2600);
  const p = (n) => OUT + '/' + TAG + '-' + v.name + '-' + n + '.png';
  await page.screenshot({ path: p('01-hero') });
  // estados do console
  for (const k of [1, 2, 3]) {
    await page.click('[data-console-step="' + k + '"]');
    await page.waitForTimeout(2300);
    await page.locator('[data-console]').screenshot({ path: p('02-console-step' + (k + 1)) });
  }
  // percorre a página para disparar reveals
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < total; y += Math.round(v.height * 0.6)) { await page.evaluate((yy) => window.scrollTo(0, yy), y); await page.waitForTimeout(260); }
  await page.waitForTimeout(800);
  const overflow = await page.evaluate(() => {
    const w = document.documentElement.clientWidth;
    const bad = [];
    for (const el of document.querySelectorAll('body *')) {
      const r = el.getBoundingClientRect();
      if (r.width && (r.right > w + 1 || r.left < -1)) {
        const st = getComputedStyle(el);
        if (st.position === 'fixed') continue;
        let a = el.parentElement, clipped = false;
        while (a && a !== document.body) { const s = getComputedStyle(a); if (/(hidden|clip|auto|scroll)/.test(s.overflowX)) { clipped = true; break; } a = a.parentElement; }
        if (!clipped) bad.push(el.tagName.toLowerCase() + '.' + (el.className?.baseVal ?? el.className) + ' ' + Math.round(r.left) + '→' + Math.round(r.right));
      }
    }
    return { scrollW: document.documentElement.scrollWidth, clientW: w, bad: bad.slice(0, 10) };
  });
  // seções
  for (const id of ['produto', 'modulos', 'jornada', 'offline', 'sophie', 'seguranca', 'faq', 'contato']) {
    await page.evaluate((i) => { const el = document.getElementById(i); window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 70); }, id);
    await page.waitForTimeout(1400);
    if (id === 'jornada' && v.name === 'desktop') {
      await page.screenshot({ path: p('03-' + id + '-a') });
      await page.evaluate(() => window.scrollBy(0, 1200));
      await page.waitForTimeout(1400);
      await page.screenshot({ path: p('03-' + id + '-b') });
      continue;
    }
    await page.screenshot({ path: p('03-' + id) });
  }
  // interações
  await page.evaluate(() => document.getElementById('offline').scrollIntoView());
  await page.waitForTimeout(600);
  await page.click('[data-signal]');
  await page.waitForTimeout(900);
  await page.locator('#offline').screenshot({ path: p('04-offline-sem-internet') });
  await page.click('[data-signal]');
  await page.evaluate(() => document.getElementById('modulos').scrollIntoView());
  await page.waitForTimeout(500);
  await page.click('#tab-docs');
  await page.waitForTimeout(1000);
  await page.locator('#modulos').screenshot({ path: p('04-modulos-docs') });
  await page.click('#tab-campo');
  await page.locator('.qa').first().locator('summary').click();
  await page.waitForTimeout(600);
  // axe
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(900);
  const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
  if (v.name === 'mobile') {
    await page.click('[data-menu-toggle]');
    await page.waitForTimeout(900);
    await page.screenshot({ path: p('05-menu-aberto') });
    const axeMenu = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
    report[v.name + '-menu-axe'] = axeMenu.violations.map((x) => x.id + ' (' + x.nodes.length + ')');
    await page.keyboard.press('Escape');
  }
  // full page (sem pin para a captura ficar legível)
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(600);
  await page.screenshot({ path: p('00-fullpage'), fullPage: true });
  report[v.name] = {
    status: res?.status(),
    headers: Object.fromEntries(Object.entries(headers).filter(([k]) => /content-security|strict-transport|x-content|referrer|x-frame|permissions|x-robots|cross-origin/.test(k))),
    errors,
    overflow,
    axe: axe.violations.map((x) => ({ id: x.id, impact: x.impact, n: x.nodes.length, sample: x.nodes.slice(0, 3).map((nd) => nd.target.join(' ') + ' :: ' + (nd.failureSummary || '').slice(0, 160)) })),
    axeIncomplete: axe.incomplete.map((x) => x.id + '(' + x.nodes.length + ')'),
  };
  await ctx.close();
}
// reduced motion
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
const pg = await ctx.newPage();
const rmErr = [];
pg.on('pageerror', (e) => rmErr.push(e.message));
await pg.goto(BASE, { waitUntil: 'networkidle' });
await pg.waitForTimeout(800);
await pg.screenshot({ path: OUT + '/' + TAG + '-mobile-06-reduced-motion.png' });
report.reducedMotion = { errors: rmErr, titleVisible: await pg.evaluate(() => getComputedStyle(document.querySelector('.hero-title .w-in')).transform) };
await ctx.close();
await browser.close();
await writeFile(OUT + '/' + TAG + '-report.json', JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
