import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const baseUrl = process.env.SCREENSHOT_URL || 'http://127.0.0.1:4173/AluGlassHub/';
const outputDir = fileURLToPath(new URL('../docs/screenshots/', import.meta.url));

await mkdir(outputDir, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 980 }, deviceScaleFactor: 1 });

async function capture(name, navLabel) {
  await page.goto(baseUrl, { waitUntil: 'networkidle' });
  if (navLabel) {
    await page.getByRole('navigation').getByRole('button', { name: navLabel }).click();
    await page.waitForTimeout(350);
  }
  await page.screenshot({ path: `${outputDir}${name}.png`, fullPage: true });
}

await capture('01-dashboard', 'Dashboard');
await capture('02-quote-builder', 'Quote Builder');
await capture('03-calculator', 'Calculator');
await capture('04-orders', 'Orders');
await capture('05-guide', 'Guide');

await browser.close();
