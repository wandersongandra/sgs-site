import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const { allModules } = await import('../src/data/modules.ts');
const BASE = process.env.QA_BASE || 'http://127.0.0.1:4331/';
const OUT = path.resolve(process.env.QA_OUT || 'qa/site');
const publicRoutes = ['/', '/modulos/', ...allModules.filter((module) => module.publishPage).map((module) => `/modulos/${module.slug}/`), '/privacidade/', '/termos/'];
const browserRoutes = [...publicRoutes, '/nao-existe'];
const report = { routes: {}, crossPage: {}, nojs: {}, reducedMotion: {}, notFound: {}, errors: [] };
const VISUAL_SETTLE_MS = 250;
const waitForVisualStability = async (page) => {
  await page.evaluate(async () => {
    const animations = document.getAnimations().filter((animation) => animation.playState === 'running' || animation.playState === 'pending');
    if (animations.length) await Promise.race([Promise.allSettled(animations.map((animation) => animation.finished)), new Promise((resolve) => setTimeout(resolve, 1000))]);
  });
  await page.waitForTimeout(VISUAL_SETTLE_MS);
};
const axe = (page) => new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});

const collectErrors = (page) => {
  const errors = [];
  page.on('console', (message) => { if (message.type() === 'error') errors.push(`console: ${message.text()}`); });
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('requestfailed', (request) => errors.push(`requestfailed: ${request.url()}`));
  return errors;
};

for (const view of [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'tablet', width: 768, height: 900 },
  { name: 'mobile', width: 390, height: 844, isMobile: true, hasTouch: true },
]) {
  for (const route of browserRoutes) {
    const context = await browser.newContext({ viewport: { width: view.width, height: view.height }, isMobile: view.isMobile, hasTouch: view.hasTouch });
    const page = await context.newPage();
    const errors = collectErrors(page);
    const response = await page.goto(new URL(route.slice(1), BASE).href, { waitUntil: 'networkidle' });
    await waitForVisualStability(page);
    const initial = await page.evaluate(() => {
      const visible = (element) => {
        const style = getComputedStyle(element);
        return !element.hidden && !element.closest('[hidden]') && style.display !== 'none' && style.visibility !== 'hidden' && style.width !== '0px' && element.getClientRects().length > 0;
      };
      const ctaRects = [...document.querySelectorAll('.btn')].filter(visible).map((element) => {
        const rect = element.getBoundingClientRect();
        return { text: element.textContent?.trim().replace(/\s+/g, ' ').slice(0, 80), left: rect.left, right: rect.right, width: rect.width, height: rect.height };
      }).filter((rect) => rect.width > 0 && rect.height > 0);
      return {
        h1: document.querySelectorAll('h1').length,
        robots: document.querySelector('meta[name="robots"]')?.getAttribute('content'),
        overflow: document.documentElement.scrollWidth <= window.innerWidth,
        ctaRects,
        ctaOverflow: ctaRects.filter((rect) => rect.left < 0 || rect.right > window.innerWidth),
        mainInert: document.querySelector('main')?.inert ?? null,
        drawerHidden: document.querySelector('[data-mobile-drawer]')?.hasAttribute('hidden') ?? null,
      };
    });
    const axeStates = {};
    const runAxe = async (state) => {
      const result = await axe(page);
      axeStates[state] = result.violations.map((violation) => ({ id: violation.id, impact: violation.impact, nodes: violation.nodes.length }));
      return result;
    };
    await runAxe('initial');

    let menu = null;
    if (view.isMobile) {
      await page.locator('[data-menu-toggle]').click();
      await waitForVisualStability(page);
      await runAxe('drawerOpen');
      const drawer = page.locator('[data-mobile-drawer]');
      const focusables = drawer.locator('a, button');
      const last = focusables.last();
      await last.focus();
      await page.keyboard.press('Tab');
      const wrappedForward = await page.evaluate(() => document.activeElement === document.querySelector('[data-mobile-drawer] a'));
      await focusables.first().focus();
      await page.keyboard.press('Shift+Tab');
      const wrappedBackward = await page.evaluate(() => {
        const elements = [...document.querySelectorAll('[data-mobile-drawer] a, [data-mobile-drawer] button')];
        return document.activeElement === elements[elements.length - 1];
      });
      menu = await page.evaluate(({ wrappedForward: forward, wrappedBackward: backward }) => ({
        wrappedForward: forward,
        wrappedBackward: backward,
        expandedWhileOpen: document.querySelector('[data-menu-toggle]')?.getAttribute('aria-expanded'),
        drawerHiddenWhileOpen: document.querySelector('[data-mobile-drawer]')?.hasAttribute('hidden'),
        drawerAriaHiddenWhileOpen: document.querySelector('[data-mobile-drawer]')?.getAttribute('aria-hidden'),
        mainInertWhileOpen: document.querySelector('main')?.inert,
      }), { wrappedForward, wrappedBackward });
      await page.keyboard.press('Escape');
      await page.waitForTimeout(320);
      menu.closed = {
        expanded: await page.locator('[data-menu-toggle]').getAttribute('aria-expanded'),
        hidden: await page.locator('[data-mobile-drawer]').evaluate((element) => element.hasAttribute('hidden')),
        focusReturned: await page.evaluate(() => document.activeElement === document.querySelector('[data-menu-toggle]')),
      };
      if (menu.expandedWhileOpen !== 'true' || menu.drawerHiddenWhileOpen || menu.drawerAriaHiddenWhileOpen !== 'false' || menu.mainInertWhileOpen !== true || !menu.wrappedForward || !menu.wrappedBackward || menu.closed.expanded !== 'false' || !menu.closed.hidden || !menu.closed.focusReturned) {
        errors.push(`${route}: mobile drawer state/focus failed ${JSON.stringify(menu)}`);
      }
    } else if (initial.mainInert !== false || !initial.drawerHidden) {
      errors.push(`${route}: desktop drawer baseline failed ${JSON.stringify(initial)}`);
    }

    const routeErrors = route === '/nao-existe' ? errors.filter((error) => !error.includes('status of 404')) : errors;
    const axeViolations = Object.entries(axeStates).flatMap(([state, violations]) => violations.map((violation) => ({ state, ...violation })));
    report.routes[`${route}|${view.name}`] = { status: response?.status(), errors: [...routeErrors], initial, menu, axeStates };
    report.errors.push(...routeErrors);
    const expectedStatus = route === '/nao-existe' ? 404 : 200;
    if (response?.status() !== expectedStatus) report.errors.push(`${route}|${view.name}: status ${response?.status()} != ${expectedStatus}`);
    if (initial.h1 !== 1) report.errors.push(`${route}|${view.name}: expected one h1`);
    if (!initial.overflow) report.errors.push(`${route}|${view.name}: horizontal overflow`);
    if (initial.ctaOverflow.length) report.errors.push(`${route}|${view.name}: CTA fora da viewport ${JSON.stringify(initial.ctaOverflow)}`);
    if (axeViolations.length) report.errors.push(`${route}|${view.name}: axe ${axeViolations.map((violation) => `${violation.state}:${violation.id}`).join(', ')}`);
    await page.screenshot({ path: path.join(OUT, `${route === '/' ? 'home' : route.slice(1).replaceAll('/', '-').replace(/-$/, '')}-${view.name}.png`), fullPage: true });
    await context.close();
  }
}

{
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const errors = collectErrors(page);
  await page.goto(BASE, { waitUntil: 'networkidle' });
  const offlineToggle = page.locator('[data-offline-toggle]');
  let offlineState = null;
  if (await offlineToggle.count()) {
    await offlineToggle.click();
    await waitForVisualStability(page);
    const offlineAxe = await axe(page);
    offlineState = await page.evaluate(() => ({ pressed: document.querySelector('[data-offline-toggle]')?.getAttribute('aria-pressed'), pill: document.querySelector('[data-sync-pill]')?.textContent?.trim() }));
    report.crossPage.offline = { state: offlineState, axe: offlineAxe.violations.map((violation) => ({ id: violation.id, impact: violation.impact, nodes: violation.nodes.length })) };
    if (offlineAxe.violations.length) report.errors.push(`offline active: axe ${offlineAxe.violations.map((violation) => violation.id).join(', ')}`);
  }
  if ((await offlineToggle.count()) && offlineState?.pressed !== 'true') report.errors.push(`offline simulator failed ${JSON.stringify(offlineState)}`);
  report.errors.push(...errors);
  await context.close();
}

{
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const errors = collectErrors(page);
  await page.goto(new URL('privacidade/', BASE).href, { waitUntil: 'networkidle' });
  await page.locator('a[href="/#sobre"]').first().click();
  await page.waitForLoadState('networkidle');
  await waitForVisualStability(page);
  const privacyToHome = await page.evaluate(() => ({ pathname: location.pathname, hash: location.hash, targetTop: document.querySelector('#sobre')?.getBoundingClientRect().top ?? null }));
  await page.goto(new URL('modulos/#apr', BASE).href, { waitUntil: 'networkidle' });
  await waitForVisualStability(page);
  const deepModule = await page.evaluate(() => ({ pathname: location.pathname, hash: location.hash, targetTop: document.querySelector('#apr')?.getBoundingClientRect().top ?? null, visible: Boolean(document.querySelector('#apr')) }));
  report.crossPage.links = { privacyToHome, deepModule };
  if (privacyToHome.pathname !== '/' || privacyToHome.hash !== '#sobre' || privacyToHome.targetTop === null || privacyToHome.targetTop > 120) report.errors.push(`privacy cross-page anchor failed ${JSON.stringify(privacyToHome)}`);
  if (deepModule.pathname !== '/modulos/' || deepModule.hash !== '#apr' || !deepModule.visible || deepModule.targetTop === null || deepModule.targetTop > 120) report.errors.push(`module deep link failed ${JSON.stringify(deepModule)}`);
  report.errors.push(...errors);
  await context.close();
}

{
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false });
  for (const route of publicRoutes) {
    const page = await context.newPage();
    await page.goto(new URL(route.slice(1), BASE).href, { waitUntil: 'domcontentloaded' });
    const nojs = await page.evaluate(() => ({ h1: document.querySelectorAll('h1').length, hiddenDrawer: document.querySelector('[data-mobile-drawer]')?.hasAttribute('hidden') ?? null }));
    report.nojs[route] = nojs;
    if (nojs.h1 !== 1) report.errors.push(`no-js fallback failed ${route}: ${JSON.stringify(nojs)}`);
    await page.close();
  }
  await context.close();
}

{
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await waitForVisualStability(page);
  report.reducedMotion = await page.evaluate(() => ({ reduced: document.documentElement.classList.contains('reduce-motion'), lenis: document.documentElement.classList.contains('lenis') }));
  if (!report.reducedMotion.reduced || report.reducedMotion.lenis) report.errors.push(`reduced motion failed ${JSON.stringify(report.reducedMotion)}`);
  await context.close();
}

{
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  const response = await page.goto(new URL('nao-existe', BASE).href, { waitUntil: 'load' });
  report.notFound = { status: response?.status(), robots: await page.locator('meta[name="robots"]').getAttribute('content'), h1: await page.locator('h1').count(), canonical: await page.locator('link[rel="canonical"]').count() };
  if (report.notFound.status !== 404 || report.notFound.robots !== 'noindex, nofollow' || report.notFound.h1 !== 1 || report.notFound.canonical) report.errors.push(`404 failed ${JSON.stringify(report.notFound)}`);
  await context.close();
}

await browser.close();
await writeFile(path.join(OUT, 'qa-site.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
if (report.errors.length) process.exitCode = 1;
