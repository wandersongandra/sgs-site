import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const BASE = process.env.QA_BASE || 'http://127.0.0.1:4330';
const OUT = path.resolve(process.env.QA_OUT || 'qa/shots');
const ROUTES = [
  { name: 'home', path: '/' },
  { name: 'modulos', path: '/modulos/' },
  { name: 'modulo-apr', path: '/modulos/apr/' },
];

await mkdir(OUT, { recursive: true });

async function shot(page, name, fullPage = false) {
  await page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage });
}

async function captureRoute(page, route, prefix) {
  await page.goto(new URL(route.path.slice(1), BASE).href, { waitUntil: 'networkidle' });
  await page.waitForTimeout(300);
  await shot(page, `${prefix}-${route.name}-top`);
  await page.evaluate(() => window.scrollTo(0, Math.min(420, document.documentElement.scrollHeight)));
  await page.waitForTimeout(450);
  await shot(page, `${prefix}-${route.name}-mid-scroll`);
  await page.evaluate(() => window.scrollTo(0, Math.round(document.documentElement.scrollHeight * 0.45)));
  await page.waitForTimeout(500);
  await shot(page, `${prefix}-${route.name}-mid-page`);
  await shot(page, `${prefix}-${route.name}-full`, true);
}

const browser = await chromium.launch({ headless: true });

for (const view of [
  { name: 'desktop', viewport: { width: 1440, height: 900 }, context: {} },
  { name: 'tablet', viewport: { width: 768, height: 900 }, context: {} },
  { name: 'mobile', viewport: { width: 390, height: 844 }, context: { isMobile: true, hasTouch: true } },
  { name: 'mobile-360', viewport: { width: 360, height: 844 }, context: { isMobile: true, hasTouch: true } },
]) {
  const context = await browser.newContext({ ...view.context, viewport: view.viewport, deviceScaleFactor: 1 });
  const page = await context.newPage();
  for (const route of ROUTES) await captureRoute(page, route, view.name);

  if (view.name === 'mobile') {
    await page.goto(new URL('', BASE).href, { waitUntil: 'networkidle' });
    await page.locator('[data-menu-toggle]').click();
    await page.waitForTimeout(250);
    await shot(page, 'mobile-home-drawer-open');
  }
  await context.close();
}

await browser.close();
console.log(`QA shots written to ${OUT}`);
