// Diagram PNGs in the app's theme and font (submission/THEME.md): every .mmd in submission/devpost and submission/diagrams,
// plus submission/cards/architecture.png (1920×1080) for the video.
//   MERMAID=<path to mermaid.min.js> node scripts/preview/diagrams.mjs
import fs from 'node:fs';
import { chromium } from 'playwright-core';

const FONT = 'https://ds-cdn.prod-east.frontend.public.atl-paas.net/assets/fonts/atlassian-sans/v4/AtlassianSans-latin.woff2';
const D = 'submission/diagrams', P = 'submission/devpost';
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const narrow = read(`${P}/mermaid-config.json`), wide = read(`${D}/config.json`);
const jobs = [
  ...['architecture', 'user-flow'].map((n) => ({ src: `${P}/diagram-${n}.mmd`, out: `${P}/diagram-${n}.png`, config: narrow, width: 1400 })),
  ...['architecture', 'user-flow', 'item-states'].map((n) => ({ src: `${D}/${n}.mmd`, out: `${D}/${n}.png`, config: wide, width: 1568 })),
  { src: `${D}/architecture.mmd`, out: 'submission/cards/architecture.png', config: wide, width: 1920, height: 1080, pad: 96 },
];
const browser = await chromium.launch({ channel: 'chrome', headless: true });
await Promise.all(jobs.map(async ({ src, out, config, width, height, pad = 24 }) => {
  const page = await browser.newPage({ viewport: { width: width / 2, height: (height || 1000) / 2 }, deviceScaleFactor: 2 });
  await page.setContent(`<style>@font-face{font-family:"Atlassian Sans";src:url(${FONT}) format("woff2");font-weight:400 653}
    body{margin:0;background:#FFFFFF;font-family:"Atlassian Sans"}#d{padding:${pad / 2}px;box-sizing:border-box;${height ? `height:${height / 2}px;display:flex;align-items:center` : ''}}svg{display:block;width:100%}</style><div id="d"></div>`);
  page.on('console', (m) => console.log(out, m.text()));
  await page.addScriptTag({ path: process.env.MERMAID });
  await page.evaluate(async ({ text, config }) => {
    await Promise.all(['400 16px "Atlassian Sans"', '653 16px "Atlassian Sans"'].map((f) => document.fonts.load(f)));
    window.mermaid.initialize({ startOnLoad: false, ...config });
    const box = document.getElementById('d');
    box.innerHTML = (await window.mermaid.render('g', text)).svg;
    box.firstElementChild.style.maxWidth = 'none';
    // each group title goes in the first corner that no arrow, arrow label or box touches
    const pts = [...box.querySelectorAll('.edgePaths path')].flatMap((p) => {
      const m = p.getScreenCTM(), n = p.getTotalLength();
      return Array.from({ length: Math.ceil(n / 4) }, (_, i) => p.getPointAtLength(i * 4).matrixTransform(m));
    });
    const boxes = [...box.querySelectorAll('.edgeLabel foreignObject, g.node')].map((e) => e.getBoundingClientRect());
    for (const g of box.querySelectorAll('g.cluster')) {
      const l = g.querySelector('.cluster-label'), at = l.getAttribute('transform').match(/-?[\d.]+/g).map(Number);
      const c = g.querySelector('rect').getBoundingClientRect(), t = l.getBoundingClientRect(), k = l.getScreenCTM().a, m = 8 * k;
      const spots = [c.top + m, c.bottom - m - t.height].flatMap((y) => [c.left + 1.5 * m, c.right - 1.5 * m - t.width].map((x) => [x, y]));
      const clear = ([x, y]) => pts.every((p) => p.x < x - m / 2 || p.x > x + t.width + m / 2 || p.y < y || p.y > y + t.height)
        && boxes.every((r) => r.right < x || r.left > x + t.width || r.bottom < y || r.top > y + t.height);
      const [x, y] = spots.find(clear) || (console.warn('no clear corner'), spots[0]);
      l.setAttribute('transform', `translate(${at[0] + (x - t.left) / k}, ${at[1] + (y - t.top) / k})`);
    }
  }, { text: fs.readFileSync(src, 'utf8'), config });
  await (height ? page : page.locator('#d')).screenshot({ path: out });
  console.log(out);
}));
await browser.close();
