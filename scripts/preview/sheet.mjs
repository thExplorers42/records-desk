// Put several screenshots side by side in one image, for review.
//   node scripts/preview/sheet.mjs out.png a.png b.png c.png     (paths relative to .dev/shots/)
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const SHOTS = path.join(ROOT, '.dev/shots');
const [out, ...files] = process.argv.slice(2);
const html = path.join(SHOTS, '.sheet.html');
fs.writeFileSync(html, `<!doctype html><html><body style="margin:0;background:#fff;display:flex;gap:16px;align-items:flex-start;padding:16px;font:12px sans-serif">${files.map((f) => `<figure style="margin:0;width:420px"><img src="${encodeURI(f)}" style="width:420px;display:block;border:1px solid #ddd"><figcaption>${f}</figcaption></figure>`).join('')}</body></html>`);
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: files.length * 436 + 16, height: 800 } });
await page.goto(`file://${html}`);
await page.waitForLoadState('load');
await page.screenshot({ path: path.join(SHOTS, out), fullPage: true });
await browser.close();
console.log(`✔ .dev/shots/${out}`);
