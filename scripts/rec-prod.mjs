import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const BASE = process.env.QA_BASE || 'http://127.0.0.1:4331/';
const out = path.resolve(process.env.QA_VIDEO_OUT || 'qa/prod/vid');
fs.mkdirSync(out, { recursive: true });

const routes = [
  ['home', '/'],
  ['modulos', '/modulos/'],
  ['modulo-apr', '/modulos/apr/'],
];
const views = [
  ['desk', { width: 1440, height: 900 }, false],
  ['tablet', { width: 768, height: 900 }, false],
  ['mob', { width: 390, height: 844 }, true],
];

const browser = await chromium.launch();
for (const [viewName, viewport, isMobile] of views) {
  for (const [routeName, routePath] of routes) {
    const context = await browser.newContext({
      viewport,
      isMobile,
      hasTouch: isMobile,
      deviceScaleFactor: 1,
      recordVideo: { dir: out, size: viewport },
    });
    const page = await context.newPage();
    await page.goto(new URL(routePath.slice(1), BASE).href, { waitUntil: 'networkidle' });
    await page.waitForTimeout(4500);
    const height = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    for (let y = 0; y <= height; y += isMobile ? 60 : 90) {
      if (isMobile) await page.evaluate((nextY) => window.scrollTo(0, nextY), y);
      else await page.mouse.wheel(0, 90);
      await page.waitForTimeout(45);
    }
    await page.waitForTimeout(1500);
    const video = page.video();
    await context.close();
    fs.renameSync(await video.path(), path.join(out, `${viewName}-${routeName}.webm`));
  }
}
await browser.close();
console.log(`QA videos written to ${out}`);
