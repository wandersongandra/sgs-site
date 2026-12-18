import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const BASE = process.env.QA_BASE || 'http://127.0.0.1:4331/';
const OUT = path.resolve(process.env.QA_OUT || 'qa/site');
await mkdir(OUT, { recursive: true });

const report = { views: {}, nojs: {}, reducedMotion: {}, notFound: {}, errors: [] };
const sections = ['produto', 'perfis', 'fluxo', 'modulos', 'offline', 'sophie', 'seguranca', 'perguntas', 'contato'];
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const checkOverflow = (page) =>
  page.evaluate(() => ({
    innerWidth: window.innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
    ok: document.documentElement.scrollWidth <= window.innerWidth + 1,
  }));

for (const view of [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 390, height: 844, isMobile: true, hasTouch: true },
]) {
  const context = await browser.newContext({ viewport: { width: view.width, height: view.height }, isMobile: view.isMobile, hasTouch: view.hasTouch });
  const page = await context.newPage();
  const errors = [];
  page.on('console', (message) => message.type() === 'error' && errors.push(`console: ${message.text()}`));
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('requestfailed', (request) => errors.push(`requestfailed: ${request.url()}`));
  const response = await page.goto(BASE, { waitUntil: 'networkidle' });
  await wait(400);

  const initial = await page.evaluate((ids) => ({
    ids: ids.filter((id) => !document.getElementById(id)),
    motionReady: document.documentElement.classList.contains('motion-ready'),
    indexableMeta: document.querySelector('meta[name="robots"]')?.getAttribute('content'),
  }), sections);
  await page.evaluate(() => {
    const target = document.getElementById('seguranca');
    if (!target) return;
    const root = document.documentElement;
    const previousBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    window.scrollTo(0, target.getBoundingClientRect().top + window.scrollY);
    root.style.scrollBehavior = previousBehavior;
  });
  await wait(120);
  const currentNav = await page.evaluate(() => document.querySelector('[data-section-link][aria-current="location"]')?.getAttribute('href') ?? null);
  await page.evaluate(() => window.scrollTo(0, 0));
  await wait(80);
  const overflowBefore = await checkOverflow(page);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await wait(500);
  const overflowAfter = await checkOverflow(page);
  const reveal = await page.evaluate(() => [...document.querySelectorAll('[data-reveal]')].filter((element) => getComputedStyle(element).opacity === '0').length);

  const tabResult = await page.evaluate(() => ({
    count: document.querySelectorAll('[data-mod-tab]').length,
    panels: [...document.querySelectorAll('[data-mod-panel]')].filter((panel) => !panel.hidden).map((panel) => panel.id),
  }));
  await page.locator('#tab-docs').click();
  const tabAfter = await page.evaluate(() => ({
    selected: document.querySelector('[data-mod-tab][aria-selected="true"]')?.id,
    panels: [...document.querySelectorAll('[data-mod-panel]')].filter((panel) => !panel.hidden).map((panel) => panel.id),
  }));

  let menu = null;
  if (view.isMobile) {
    await page.locator('[data-menu-toggle]').click();
    await wait(250);
    const focusables = await page.locator('[data-mobile-drawer] a, [data-mobile-drawer] button').count();
    const lastDrawerControl = page.locator('[data-mobile-drawer] a, [data-mobile-drawer] button').last();
    const backgroundInert = await page.evaluate(() => document.querySelector('main')?.hasAttribute('inert'));
    await lastDrawerControl.evaluate((element) => element.focus());
    await page.keyboard.press('Tab');
    const focusAfterTab = await page.evaluate(() => ({
      withinDrawer: document.activeElement?.closest('[data-mobile-drawer]') !== null,
      firstDrawerLink: document.activeElement === document.querySelector('[data-mobile-drawer] a'),
    }));
    const wrapped = focusAfterTab.withinDrawer && focusAfterTab.firstDrawerLink;
    await page.keyboard.press('Escape');
    await wait(300);
    menu = await page.evaluate(({ focusables: focusableCount, wrapped: focusWrapped, backgroundInert: drawerBackgroundInert }) => ({
      focusables: focusableCount,
      wrapped: focusWrapped,
      expanded: document.querySelector('[data-menu-toggle]')?.getAttribute('aria-expanded'),
      hidden: document.querySelector('[data-mobile-drawer]')?.hasAttribute('hidden'),
      activeToggle: document.activeElement === document.querySelector('[data-menu-toggle]'),
      inert: document.querySelector('main')?.hasAttribute('inert'),
      backgroundInert: drawerBackgroundInert,
    }), { focusables, wrapped, backgroundInert });
  }

  const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  const viewReport = {
    status: response?.status(),
    errors,
    initial,
    currentNav,
    overflowBefore,
    overflowAfter,
    hiddenRevealsAfterScroll: reveal,
    tabs: { initial: tabResult, afterClick: tabAfter },
    menu,
    axe: axe.violations.map((violation) => ({
      id: violation.id,
      impact: violation.impact,
      nodes: violation.nodes.map((node) => ({ target: node.target, html: node.html, failureSummary: node.failureSummary })),
    })),
  };
  report.views[view.name] = viewReport;
  report.errors.push(...errors);
  if (response?.status() !== 200) report.errors.push(`${view.name}: home status ${response?.status()}`);
  if (initial.ids.length) report.errors.push(`${view.name}: missing sections ${initial.ids.join(', ')}`);
  if (currentNav !== '#seguranca') report.errors.push(`${view.name}: current section indicator failed (${currentNav})`);
  if (!initial.motionReady) report.errors.push(`${view.name}: motion did not initialize`);
  if (!overflowBefore.ok || !overflowAfter.ok) report.errors.push(`${view.name}: horizontal overflow`);
  if (reveal) report.errors.push(`${view.name}: ${reveal} reveal(s) remained hidden after scroll`);
  if (tabAfter.selected !== 'tab-docs' || tabAfter.panels.join() !== 'panel-docs') report.errors.push(`${view.name}: module tabs failed`);
  if (axe.violations.length) report.errors.push(`${view.name}: axe ${axe.violations.map((violation) => violation.id).join(', ')}`);
  if (menu && (menu.expanded !== 'false' || !menu.hidden || !menu.activeToggle || menu.inert || !menu.backgroundInert || !menu.wrapped)) report.errors.push(`mobile: drawer focus/state failed ${JSON.stringify(menu)}`);

  await page.screenshot({ path: path.join(OUT, `${view.name}.png`), fullPage: true });
  await context.close();
}

{
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  report.nojs = await page.evaluate(() => ({
    h1: Boolean(document.querySelector('h1')),
    hiddenPanels: [...document.querySelectorAll('[data-mod-panel]')].filter((panel) => panel.hasAttribute('hidden')).length,
    hiddenReveals: [...document.querySelectorAll('[data-reveal]')].filter((element) => getComputedStyle(element).opacity === '0').length,
  }));
  if (report.nojs.hiddenPanels || report.nojs.hiddenReveals || !report.nojs.h1) report.errors.push(`no-js fallback failed ${JSON.stringify(report.nojs)}`);
  await context.close();
}

{
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await wait(300);
  report.reducedMotion = await page.evaluate(() => ({
    reduced: document.documentElement.classList.contains('reduce-motion'),
    hiddenReveals: [...document.querySelectorAll('[data-reveal]')].filter((element) => getComputedStyle(element).opacity === '0').length,
    lenis: document.documentElement.classList.contains('lenis'),
  }));
  if (!report.reducedMotion.reduced || report.reducedMotion.hiddenReveals || report.reducedMotion.lenis) report.errors.push(`reduced motion failed ${JSON.stringify(report.reducedMotion)}`);
  await context.close();
}

{
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  const response = await page.goto(new URL('nao-existe', BASE).href, { waitUntil: 'load' });
  report.notFound = {
    status: response?.status(),
    robots: await page.locator('meta[name="robots"]').getAttribute('content'),
  };
  if (report.notFound.status !== 404 || report.notFound.robots !== 'noindex, nofollow') report.errors.push(`404 failed ${JSON.stringify(report.notFound)}`);
  await context.close();
}

await browser.close();
await writeFile(path.join(OUT, 'qa-site.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
if (report.errors.length) process.exitCode = 1;
