// Pictures in the app's theme (submission/THEME.md).
//   node scripts/preview/cards.mjs title          title and end card, 1920×1080, into submission/cards/
//   node scripts/preview/cards.mjs cards.json     gallery cards, 1400 px wide: [{ out, src (one file or several side by side), head, accent, line }]
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

const FONT = 'https://ds-cdn.prod-east.frontend.public.atl-paas.net/assets/fonts/atlassian-sans/v4/AtlassianSans-latin.woff2';
const BASE = `@font-face{font-family:"Atlassian Sans";src:url(${FONT}) format("woff2");font-weight:400 653}
  *{box-sizing:border-box;margin:0}body{font-family:"Atlassian Sans",ui-sans-serif,-apple-system,"Segoe UI",sans-serif;background:#FFFFFF;color:#292A2E}`;
const TITLES = [
  { out: 'submission/cards/title.png', head: 'One Search', line: 'Five people ask and the city searches once.' },
  { out: 'submission/cards/end.png', head: 'One Search', line: 'Five people ask and the city searches once.', link: 'github.com/thexplorers42/records-desk' },
];

const titlePage = (c) => `<style>${BASE}body{height:1080px;padding:96px;display:flex;flex-direction:column;justify-content:center}
  h1{font-size:112px;line-height:120px;font-weight:653;letter-spacing:-2px;border-left:8px solid #AF59E1;padding-left:40px}
  p{font-size:48px;line-height:60px;color:#505258;margin:32px 0 0 48px}a{font-size:32px;color:#1868DB;margin:64px 0 0 48px}</style>
  <h1>${c.head}</h1><p>${c.line}</p>${c.link ? `<a>${c.link}</a>` : ''}`;
const galleryPage = (c) => `<style>${BASE}body{padding:48px;background:#F8F8F8}
  h1{font-size:46px;line-height:54px;font-weight:653;letter-spacing:-.8px}h1 b{color:#1868DB;font-weight:653}p{font-size:24px;line-height:32px;color:#505258;margin:8px 0 32px}
    .row{display:flex;gap:16px;align-items:flex-start}img{display:block;flex:1;min-width:0;width:100%;border:1px solid #DDDEE1;border-radius:8px}</style>
  <h1>${c.head} <b>${c.accent}</b></h1><p>${c.line}</p><div class="row">${[c.src].flat().map((f) => `<img src="data:image/png;base64,${fs.readFileSync(f).toString('base64')}">`).join('')}</div>`;

const titles = process.argv[2] === 'title';
const cards = titles ? TITLES : JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const browser = await chromium.launch({ channel: 'chrome', headless: true });
await Promise.all(cards.map(async (c) => {
  const page = await browser.newPage({ viewport: titles ? { width: 1920, height: 1080 } : { width: 1400, height: 900 } });
  await page.setContent(titles ? titlePage(c) : galleryPage(c));
  await page.waitForFunction(() => [...document.images].every((i) => i.complete));
  await page.evaluate(() => document.fonts.ready);
  fs.mkdirSync(path.dirname(c.out), { recursive: true });
  await page.screenshot({ path: c.out, fullPage: !titles });
  console.log(path.basename(c.out));
}));
await browser.close();
