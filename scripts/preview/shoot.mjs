// Screenshots of Records Desk's screens drawn with Atlaskit components (host.jsx), from the component trees that
// scripts/render-ui.mjs saved in .dev/ui/. Uses the installed Google Chrome, headless.
//
//   npm --prefix scripts/preview install        (once)
//   node scripts/preview/shoot.mjs panel-letter:400 today-prr:1100 settings-prr:900 "panel-letter:400x700"
//   node scripts/preview/shoot.mjs all           every rendered case at its screen's usual width
//
// Writes .dev/shots/<case>@<width>.png. A width alone takes the full page height; WIDTHxHEIGHT clips.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { chromium } from 'playwright-core';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const ROOT = path.resolve(HERE, '../..');
const UI = path.join(ROOT, '.dev/ui');
const SHOTS = path.join(ROOT, '.dev/shots');
fs.mkdirSync(SHOTS, { recursive: true });

// Usual widths: the issue view's right-hand Details column, a JSM queue page, a project settings page.
const WIDTH = { panel: 400, today: 1100, settings: 900 };
// What the host draws around each screen, roughly, so a shot reads as it would on the site.
const FRAME = {
  panel: (w) => `<div style="width:${w}px;border:1px solid var(--ds-border);border-radius:6px;background:var(--ds-surface)"><div style="padding:10px 12px;font:var(--ds-font-heading-xsmall);border-bottom:1px solid var(--ds-border)">Records Desk</div><div id="root" style="padding:12px"></div></div>`,
  today: (w) => `<div style="width:${w}px"><div style="font:var(--ds-font-heading-large);margin:0 0 16px">Records Desk</div><div id="root"></div></div>`,
  settings: (w) => `<div style="width:${w}px"><div style="font:var(--ds-font-heading-large);margin:0 0 16px">Records Desk</div><div id="root"></div></div>`,
};

const bundle = path.join(HERE, '.bundle.js');
execFileSync(path.join(HERE, 'node_modules/.bin/esbuild'), [path.join(HERE, 'host.jsx'), '--bundle', '--format=iife', '--platform=browser',
  `--outfile=${bundle}`, '--define:process.env.NODE_ENV="production"', '--log-level=error', '--jsx=automatic', '--loader:.js=jsx'], { cwd: HERE, stdio: 'inherit' });
const css = bundle.replace(/\.js$/, '.css');

let args = process.argv.slice(2);
if (!args.length || args[0] === 'all') {
  args = fs.readdirSync(UI).filter((f) => /^(panel|today|settings)-.*\.json$/.test(f)).map((f) => f.replace(/\.json$/, ''));
}

const browser = await chromium.launch({ channel: 'chrome', headless: true });
let failed = 0;
try {
  for (const arg of args) {
    const [name, sizes] = arg.split(':');
    const screen = name.split('-')[0];
    const doc = JSON.parse(fs.readFileSync(path.join(UI, `${name}.json`), 'utf8'));
    for (const size of (sizes || String(WIDTH[screen] || 800)).split(',')) {
      const [w, h] = size.split('x').map(Number);
      const page = await browser.newPage({ viewport: { width: w + 48, height: h || 900 }, deviceScaleFactor: 2 });
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)); });
      await page.setContent(`<!doctype html><html data-color-mode="light" data-theme="light:light spacing:spacing typography:typography shape:shape"><head><meta charset="utf-8"></head><body><div style="padding:24px">${(FRAME[screen] || ((x) => `<div id="root" style="width:${x}px"></div>`))(w)}</div></body></html>`);
      await page.evaluate((d) => { window.__DOC__ = d; }, doc);
      if (fs.existsSync(css)) await page.addStyleTag({ path: css });
      await page.addScriptTag({ path: bundle });
      await page.waitForTimeout(900);
      const unmapped = await page.evaluate(() => [...document.querySelectorAll('[title^="unmapped"]')].map((e) => e.title));
      const file = path.join(SHOTS, `${name}@${size}.png`);
      await page.screenshot({ path: file, fullPage: !h });
      if (errors.length || unmapped.length) failed += 1;
      console.log(`${errors.length ? '✘' : '✔'} ${path.relative(ROOT, file)}${unmapped.length ? ` unmapped: ${[...new Set(unmapped)].join(', ')}` : ''}${errors.length ? ` errors: ${errors.slice(0, 3).join(' | ')}` : ''}`);
      await page.close();
    }
  }
} finally {
  await browser.close();
}
process.exitCode = failed ? 1 : 0;
