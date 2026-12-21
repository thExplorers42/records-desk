// Gallery cards for Devpost: a headline and one line over a cropped production screenshot, 1400 px wide.
//   node scripts/preview/cards.mjs cards.json     [{ out, src, head, accent, line }]
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

const cards = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const browser = await chromium.launch({ channel: 'chrome', headless: true });
await Promise.all(cards.map(async (c) => {
  const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
  const img = `data:image/png;base64,${fs.readFileSync(c.src).toString('base64')}`;
  await page.setContent(`<style>*{box-sizing:border-box;margin:0}body{font-family:-apple-system,sans-serif;background:#F7F8F9;border-top:8px solid #0C66E4;padding:40px}
    h1{font-size:46px;letter-spacing:-1px;color:#172B4D}h1 b{color:#0C66E4}p{font-size:24px;color:#44546F;margin:10px 0 32px}
    img{display:block;width:100%;border:1px solid #DCDFE4;border-radius:12px;box-shadow:0 8px 24px #091e4222}</style>
    <h1>${c.head} <b>${c.accent}</b></h1><p>${c.line}</p><img src="${img}">`);
  await page.waitForFunction(() => document.images[0].complete);
  await page.screenshot({ path: c.out, fullPage: true });
  console.log(path.basename(c.out));
}));
await browser.close();
