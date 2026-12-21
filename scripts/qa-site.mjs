import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
const { allModules } = await import('../src/data/modules.ts');

const BASE = process.env.QA_BASE || 'http://127.0.0.1:4331/';
const OUT = path.resolve(process.env.QA_OUT || 'qa/site');
const publicRoutes = [
  '/',
  '/modulos/',
  ...allModules.filter((module) => module.publishPage).map((module) => `/modulos/${module.slug}/`),
  '/privacidade/',
  '/termos/',
];
const browserRoutes = [...publicRoutes, '/nao-existe'];
const report = { routes: {}, crossPage: {}, nojs: {}, reducedMotion: {}, notFound: {}, errors: [] };
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const VISUAL_SETTLE_MS = 400;
const waitForVisualStability = async (page) => {
  await page.evaluate(async () => {
    const animations = document.getAnimations().filter((animation) => animation.playState === 'running' || animation.playState === 'pending');
    if (!animations.length) return;
    await Promise.race([
      Promise.allSettled(animations.map((animation) => animation.finished)),
      new Promise((resolve) => setTimeout(resolve, 1000)),
    ]);
  });
  await page.waitForTimeout(VISUAL_SETTLE_MS);
};
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
await mkdir(OUT, { recursive: true });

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
    await wait(300);
    const initial = await page.evaluate(() => {
      const visible = (element) => {
        const styles = getComputedStyle(element);
        return !element.hidden && styles.display !== 'none' && styles.visibility !== 'hidden' && element.getClientRects().length > 0;
      };
      const ctaRects = [...document.querySelectorAll('.btn')]
        .map((element) => {
          const styles = getComputedStyle(element);
          const rect = element.getBoundingClientRect();
          return {
            visible: visible(element) && !element.closest('[hidden]'),
            width: rect.width,
            height: rect.height,
            text: element.textContent?.trim().replace(/\s+/g, ' ').slice(0, 80),
            left: rect.left,
            right: rect.right,
            top: rect.top,
            bottom: rect.bottom,
            display: styles.display,
          };
        })
        .filter((rect) => rect.visible && rect.width > 0 && rect.height > 0)
        .map(({ visible: _visible, width: _width, height: _height, display: _display, ...rect }) => rect);
      return {
        h1: document.querySelectorAll('h1').length,
        motionReady: document.documentElement.classList.contains('motion-ready'),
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
      const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      axeStates[state] = result.violations.map((violation) => ({ id: violation.id, impact: violation.impact, nodes: violation.nodes.length }));
      return result;
    };
    await waitForVisualStability(page);
    await runAxe('initial');
    const firstFaq = page.locator('details').first();
    if (await firstFaq.count()) {
      const faqWasOpen = (await firstFaq.getAttribute('open')) !== null;
      if (!faqWasOpen) await firstFaq.locator('summary').click();
      await waitForVisualStability(page);
      await runAxe('faqOpen');
      if (!faqWasOpen) await firstFaq.locator('summary').click();
    }
    let menu = null;
    if (view.isMobile) {
      await page.locator('[data-menu-toggle]').click();
      await wait(250);
      const drawer = page.locator('[data-mobile-drawer]');
      const focusables = await drawer.locator('a, button').count();
      const openState = await page.evaluate(() => {
        const main = document.querySelector('main');
        const toggle = document.querySelector('[data-menu-toggle]');
        const drawerElement = document.querySelector('[data-mobile-drawer]');
        return {
          inertWhileOpen: main?.inert ?? null,
          inertAttributeWhileOpen: main?.hasAttribute('inert') ?? null,
          mainAriaHiddenWhileOpen: main?.getAttribute('aria-hidden'),
          expandedWhileOpen: toggle?.getAttribute('aria-expanded'),
          drawerHiddenWhileOpen: drawerElement?.hasAttribute('hidden') ?? null,
          drawerAriaHiddenWhileOpen: drawerElement?.getAttribute('aria-hidden'),
        };
      });
      await waitForVisualStability(page);
      await runAxe('drawerOpen');
      const last = drawer.locator('a, button').last();
      await last.focus();
      await page.keyboard.press('Tab');
      const wrappedForward = await page.evaluate(() => document.activeElement === document.querySelector('[data-mobile-drawer] a'));
      await drawer.locator('a, button').first().focus();
      await page.keyboard.press('Shift+Tab');
      const wrappedBackward = await page.evaluate(() => {
        const focusables = [...document.querySelectorAll('[data-mobile-drawer] a, [data-mobile-drawer] button')];
        return document.activeElement === focusables[focusables.length - 1];
      });
      await page.keyboard.press('Escape');
      await wait(320);
      menu = await page.evaluate(({ count, open, wrappedForward: didWrapForward, wrappedBackward: didWrapBackward }) => ({
        focusables: count,
        wrappedForward: didWrapForward,
        wrappedBackward: didWrapBackward,
        inertWhileOpen: open.inertWhileOpen,
        inertAttributeWhileOpen: open.inertAttributeWhileOpen,
        mainAriaHiddenWhileOpen: open.mainAriaHiddenWhileOpen,
        expandedWhileOpen: open.expandedWhileOpen,
        drawerHiddenWhileOpen: open.drawerHiddenWhileOpen,
        drawerAriaHiddenWhileOpen: open.drawerAriaHiddenWhileOpen,
        expanded: document.querySelector('[data-menu-toggle]')?.getAttribute('aria-expanded'),
        hidden: document.querySelector('[data-mobile-drawer]')?.hasAttribute('hidden'),
        drawerAriaHidden: document.querySelector('[data-mobile-drawer]')?.getAttribute('aria-hidden'),
        focusReturned: document.activeElement === document.querySelector('[data-menu-toggle]'),
        inertAfterClose: document.querySelector('main')?.inert ?? null,
        inertAttributeAfterClose: document.querySelector('main')?.hasAttribute('inert') ?? null,
        mainAriaHiddenAfterClose: document.querySelector('main')?.getAttribute('aria-hidden'),
      }), { count: focusables, open: openState, wrappedForward, wrappedBackward });
      if (
        menu.expandedWhileOpen !== 'true' ||
        menu.drawerHiddenWhileOpen ||
        menu.drawerAriaHiddenWhileOpen !== 'false' ||
        menu.inertWhileOpen !== true ||
        menu.inertAttributeWhileOpen !== true ||
        menu.mainAriaHiddenWhileOpen !== 'true' ||
        menu.expanded !== 'false' ||
        !menu.hidden ||
        menu.drawerAriaHidden !== 'true' ||
        !menu.focusReturned ||
        menu.inertAfterClose !== false ||
        menu.inertAttributeAfterClose ||
        menu.mainAriaHiddenAfterClose !== null ||
        !menu.wrappedForward ||
        !menu.wrappedBackward
      ) errors.push(`${route}: mobile drawer state/focus failed ${JSON.stringify(menu)}`);
    } else if (initial.mainInert !== false || !initial.drawerHidden) {
      errors.push(`${route}: desktop drawer baseline failed ${JSON.stringify(initial)}`);
    }
    const routeErrors = route === '/nao-existe' ? errors.filter((error) => !error.includes('Failed to load resource: the server responded with a status of 404 (Not Found)')) : errors;
    const axeViolations = Object.entries(axeStates).flatMap(([state, violations]) => violations.map((violation) => ({ state, ...violation })));
    const viewReport = { status: response?.status(), errors: [...routeErrors], initial, menu, axe: axeStates.initial ?? [], axeStates };
    report.routes[`${route}|${view.name}`] = viewReport;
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
  await page.locator('[data-mod-tab]').first().focus();
  await page.keyboard.press('End');
  const endTab = await page.locator('[data-mod-tab]').last().getAttribute('aria-selected');
  await page.keyboard.press('Home');
  const homeTab = await page.locator('[data-mod-tab]').first().getAttribute('aria-selected');
  await page.keyboard.press('ArrowRight');
  const arrowTab = await page.locator('[data-mod-tab]').nth(1).getAttribute('aria-selected');
  await waitForVisualStability(page);
  const axeTabChanged = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  const offlineToggle = page.locator('[data-offline-toggle]');
  let axeOffline = null;
  if (await offlineToggle.count()) {
    await offlineToggle.click();
    await waitForVisualStability(page);
    axeOffline = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  }
  report.crossPage.tabs = { endTab, homeTab, arrowTab };
  report.crossPage.axeStates = {
    tabChanged: axeTabChanged.violations.map((violation) => ({ id: violation.id, impact: violation.impact, nodes: violation.nodes.length })),
    offlineActive: axeOffline?.violations.map((violation) => ({ id: violation.id, impact: violation.impact, nodes: violation.nodes.length })) ?? [],
  };
  if (endTab !== 'true' || homeTab !== 'true' || arrowTab !== 'true') report.errors.push(`tabs keyboard failed ${JSON.stringify(report.crossPage.tabs)}`);
  if (axeTabChanged.violations.length) report.errors.push(`tabs active: axe ${axeTabChanged.violations.map((violation) => violation.id).join(', ')}`);
  if (axeOffline?.violations.length) report.errors.push(`offline active: axe ${axeOffline.violations.map((violation) => violation.id).join(', ')}`);
  report.errors.push(...errors);
  await context.close();
}

{
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const errors = collectErrors(page);
  await page.goto(new URL('privacidade/', BASE).href, { waitUntil: 'networkidle' });
  await page.locator('a[href="/#seguranca"]').first().click();
  await page.waitForLoadState('networkidle');
  await wait(250);
  const privacyToHome = await page.evaluate(() => ({ pathname: location.pathname, hash: location.hash, targetTop: document.querySelector('#seguranca')?.getBoundingClientRect().top ?? null }));
  await page.goto(new URL('modulos/#apr', BASE).href, { waitUntil: 'networkidle' });
  await wait(250);
  const deepModule = await page.evaluate(() => ({ pathname: location.pathname, hash: location.hash, targetTop: document.querySelector('#apr')?.getBoundingClientRect().top ?? null, visible: Boolean(document.querySelector('#apr')) }));
  report.crossPage.links = { privacyToHome, deepModule };
  if (privacyToHome.pathname !== '/' || privacyToHome.hash !== '#seguranca' || privacyToHome.targetTop === null || privacyToHome.targetTop > 120) report.errors.push(`privacy cross-page anchor failed ${JSON.stringify(privacyToHome)}`);
  if (deepModule.pathname !== '/modulos/' || deepModule.hash !== '#apr' || !deepModule.visible || deepModule.targetTop === null || deepModule.targetTop > 120) report.errors.push(`module deep link failed ${JSON.stringify(deepModule)}`);
  report.errors.push(...errors);
  await context.close();
}

{
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false });
  for (const route of publicRoutes) {
    const page = await context.newPage();
    await page.goto(new URL(route.slice(1), BASE).href, { waitUntil: 'domcontentloaded' });
    const nojs = await page.evaluate(() => ({ h1: document.querySelectorAll('h1').length, hiddenPanels: [...document.querySelectorAll('[data-mod-panel]')].filter((panel) => panel.hasAttribute('hidden')).length, hiddenReveals: [...document.querySelectorAll('[data-reveal]')].filter((element) => getComputedStyle(element).opacity === '0').length }));
    report.nojs[route] = nojs;
    if (nojs.h1 !== 1 || nojs.hiddenPanels || nojs.hiddenReveals) report.errors.push(`no-js fallback failed ${route}: ${JSON.stringify(nojs)}`);
    await page.close();
  }
  await context.close();
}

{
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await wait(250);
  report.reducedMotion = await page.evaluate(() => ({ reduced: document.documentElement.classList.contains('reduce-motion'), hiddenReveals: [...document.querySelectorAll('[data-reveal]')].filter((element) => getComputedStyle(element).opacity === '0').length, lenis: document.documentElement.classList.contains('lenis') }));
  if (!report.reducedMotion.reduced || report.reducedMotion.hiddenReveals || report.reducedMotion.lenis) report.errors.push(`reduced motion failed ${JSON.stringify(report.reducedMotion)}`);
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
