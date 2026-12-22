#!/usr/bin/env node
// Render One Search's UI Kit screens without the Atlassian host, from real resolver responses.
//
//   node scripts/render-ui.mjs capture                 fetch the screens' data from the demo site (dev harness)
//   node scripts/render-ui.mjs capture-live [KEY]      the same from the production site over REST (no harness)
//   node scripts/render-ui.mjs [case ...] [--print]    render all cases, or some (e.g. panel:letter)
//   node scripts/render-ui.mjs panel:letter --click "Reply"   click buttons by label (repeatable), then render
//
// Each screen is bundled for Node and run with a stand-in for the host bridge: `invoke` answers from the captured
// fixtures, and the component tree UI Kit sends to the host is saved to .dev/ui/<case>.json (drawn with Atlaskit by
// scripts/preview/shoot.mjs) and as a readable outline in .dev/ui/<case>.txt. It catches runtime errors and shows what
// a clerk would read and click. The host's own frame and styling are approximated, not reproduced.
import { noRecordsNotice, releaseNotice, toText } from '../app/src/core/letters.js';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const APP = path.join(ROOT, 'app');
const OUT = path.join(ROOT, '.dev/ui');
fs.mkdirSync(OUT, { recursive: true });

// ---------- fixtures: real resolver responses ----------

// Panel cases on the demo project PRR (see STATUS.md for what each request is).
const PANEL_CASES = {
  letter: 'PRR-15', // six-item letter: published, partly published, searches
  shared: 'PRR-8', // shares a search with PRR-3
  clarify: 'PRR-11', // too broad: a question for the requester
  published: 'PRR-13', // answered from a published dataset, reply ready
  answered: 'PRR-12', // reply sent
  released: 'PRR-2', // answered by a released shared search
  searches: 'PRR-4', // five items to search
  extended: 'PRR-6', // extension sent
  overdue: 'PRR-1',
  task: 'PRR-14', // a shared search task
};

async function harness(op, args) {
  const url = fs.readFileSync(path.join(ROOT, '.dev-webtrigger'), 'utf8').trim();
  const token = fs.readFileSync(path.join(ROOT, '.dev-token'), 'utf8').trim();
  const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-dev-token': token }, body: JSON.stringify({ op, args }) });
  const out = await res.json();
  if (!out.ok) throw new Error(`${op}: ${out.error}`);
  return out.result;
}

async function capture() {
  const resolve = (screen, functionKey, where) => harness('resolve', { screen, functionKey, ...where });
  const fixtures = {};
  for (const [name, issueKey] of Object.entries(PANEL_CASES)) {
    fixtures[`panel:${name}`] = { 'panel.load': await resolve('panel', 'panel.load', { issueKey }) };
  }
  // What the extension dialog shows before anything is sent (read-only).
  fixtures['panel:searches']['panel.previewExtension'] = await resolve('panel', 'panel.previewExtension', { issueKey: PANEL_CASES.searches, payload: { reason: 'The records are stored at another location.' } });
  fixtures['today:prr'] = { 'today.load': await resolve('today', 'today.load', { projectKey: 'PRR' }) };
  const settings = await resolve('settings', 'settings.load', { projectKey: 'PRR' });
  fixtures['settings:prr'] = { 'settings.load': settings, 'settings.spaces': await resolve('settings', 'settings.spaces', { projectKey: 'PRR' }) };
  fs.writeFileSync(path.join(OUT, 'fixtures.json'), JSON.stringify(fixtures, null, 1));
  console.log(`captured ${Object.keys(fixtures).length} cases into .dev/ui/fixtures.json`);
}

// The same screens from the production site's own requests, read over REST (scripts/atl.sh) and passed through the same
// core code the resolvers use. Reads only; the model is not called.
async function captureProduction(projectKey = 'PRR') {
  const { panelView, todayView } = await import('../app/src/core/view.js');
  const { jurisdictionOptions } = await import('../app/src/core/jurisdictions.js');
  const atl = (method, p, body) => JSON.parse(execFileSync(path.join(ROOT, 'scripts/atl.sh'), [method, p, ...(body ? [JSON.stringify(body)] : [])], { encoding: 'utf8', maxBuffer: 5e7 }));
  const { issues } = atl('POST', '/rest/api/3/search/jql', { jql: `project = ${projectKey} AND statusCategory != Done ORDER BY key`, fields: ['summary', 'duedate', 'created', 'status', 'labels'], properties: ['records-desk', 'records-desk-search'], maxResults: 100 });
  const settings = { jurisdiction: 'us-il', office: 'City Records Office', closures: [], timezone: 'America/Chicago', enabled: true, ai: true, readingRoom: { name: 'City Records Office reading room', url: '#' } };
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: settings.timezone }).format(new Date());
  const requests = issues.filter((i) => i.properties?.['records-desk']).map((i) => ({ issueKey: i.key, summary: i.fields.summary, created: i.fields.created, duedate: i.fields.duedate, state: i.properties['records-desk'] }));
  const tasks = issues.filter((i) => i.properties?.['records-desk-search']).map((i) => ({ key: i.key, summary: i.fields.summary, duedate: i.fields.duedate, status: i.fields.status.name, ...i.properties['records-desk-search'] }));
  const fixtures = { 'today:live': { 'today.load': todayView({ requests, tasks, settings, today }) } };
  for (const r of requests) {
    fixtures[`panel:${r.issueKey}`] = { 'panel.load': panelView({ issue: { key: r.issueKey, summary: r.summary, duedate: r.duedate }, state: r.state, settings, today }) };
  }
  const old = JSON.parse(fs.readFileSync(path.join(OUT, 'fixtures.json'), 'utf8'));
  fixtures['settings:prr'] = old['settings:prr'];
  fixtures['panel:task'] = old['panel:task'];
  fixtures['settings:prr']['settings.load'].jurisdictions ??= jurisdictionOptions();
  fs.writeFileSync(path.join(OUT, 'fixtures-live.json'), JSON.stringify(fixtures, null, 1));
  console.log(`captured ${Object.keys(fixtures).length} cases into .dev/ui/fixtures-live.json`);
}

// States that are hard to catch live, derived from the captured ones.
function derived(fixtures) {
  const out = {};
  const settings = fixtures['settings:prr']?.['settings.load'];
  if (settings) {
    out['settings:fresh'] = {
      'settings.load': {
        ...settings,
        settings: { ...settings.settings, enabled: false, readingRoom: null, office: 'Records office' },
        sources: { count: 0, at: null },
        sampleLoaded: 0,
        otherProjects: [],
      },
      'settings.spaces': fixtures['settings:prr']['settings.spaces'],
    };
  }
  out['today:off'] = { 'today.load': { enabled: false } };
  const today = (fixtures['today:live'] || fixtures['today:prr'])?.['today.load'];
  if (today) {
    const none = Object.fromEntries(Object.entries(today).map(([k, v]) => [k, Array.isArray(v) ? [] : v]));
    out['today:empty'] = { 'today.load': { ...none, counts: Object.fromEntries(Object.keys(today.counts || {}).map((k) => [k, 0])), next: null } };
  }
  // A search task whose records are attached but not yet released: the Release dialog's state.
  const task = fixtures['panel:task']?.['panel.load'];
  if (task?.kind === 'search') {
    const office = settings?.settings?.office || 'Records office';
    const waiting = task.waiting.map((w) => ({ ...w, released: false }));
    const previews = waiting.map((w) => ({
      issueKey: w.issueKey,
      text: toText(releaseNotice({ ask: { n: w.n, label: w.label, text: w.askText }, files: task.files.map((f) => f.filename), office })),
    }));
    out['panel:task-open'] = { 'panel.load': { ...task, waiting, previews, releasedAll: false, page: null } };
    // The same task with nothing attached, and after "No records found" has been sent.
    const none = waiting.map((w) => ({ issueKey: w.issueKey, text: toText(noRecordsNotice({ ask: { n: w.n, label: w.label, text: w.askText }, office })) }));
    out['panel:task-nofile'] = { 'panel.load': { ...task, waiting, files: [], previews: none, releasedAll: false, page: null } };
    out['panel:task-none'] = { 'panel.load': { ...task, waiting: waiting.map((w) => ({ ...w, released: true })), files: [], previews: [], releasedAll: true, page: null, nothingFound: true } };
  }
  for (const [name, from, fn] of [['panel:tour', 'panel:PRR-163', 'panel.load'], ['today:tour', 'today:live', 'today.load'], ['settings:tour', 'settings:prr', 'settings.load']]) {
    if (fixtures[from]) out[name] = { ...fixtures[from], [fn]: { ...fixtures[from][fn], tour: true }, 'tour.seen': { ok: true } };
  }
  out['panel:preparing'] = { 'panel.load': { prepared: false, preparing: true, issueKey: 'PRR-99' } };
  out['panel:off'] = { 'panel.load': { kind: 'off' } };
  out['panel:error'] = { 'panel.load': { error: 'That didn’t work (500). Try again.' } };
  return out;
}

// ---------- rendering ----------

function esbuild() {
  const local = path.join(ROOT, 'scripts/preview/node_modules/.bin/esbuild');
  return fs.existsSync(local) ? [local] : ['npx', '--yes', 'esbuild@0.25.11'];
}

// The screen is bundled from a copy outside app/: app/package.json says "type": "module", and under that rule a
// default import of a CommonJS package (`import ForgeReconciler from '@forge/react'`) would get the whole module
// instead of its default export. Forge's own bundler does not apply that rule.
function bundle(screen) {
  const outfile = path.join(OUT, `${screen}.cjs`);
  const src = path.join(OUT, 'src');
  fs.mkdirSync(src, { recursive: true });
  fs.cpSync(path.join(APP, 'src/frontend'), src, { recursive: true });
  const modules = path.join(OUT, 'node_modules');
  if (!fs.existsSync(modules)) fs.symlinkSync(path.join(APP, 'node_modules'), modules, 'dir');
  const [cmd, ...pre] = esbuild();
  execFileSync(cmd, [...pre, path.join(src, `${screen}.jsx`), '--bundle', '--platform=node', '--format=cjs',
    `--outfile=${outfile}`, '--log-level=warning', '--jsx=transform', '--define:process.env.NODE_ENV="production"'], { cwd: APP, stdio: ['ignore', 'inherit', 'inherit'] });
  return outfile;
}

const SKIP_PROPS = new Set(['children', 'xcss', 'testId', 'key', 'id', 'labelFor', 'name']);

function outline(node, depth = 0, lines = []) {
  if (!node) return lines;
  const pad = '  '.repeat(depth);
  if (node.type === 'String') {
    lines.push(`${pad}"${node.props?.text}"`);
    return lines;
  }
  const props = Object.entries(node.props || {})
    .filter(([k, v]) => !SKIP_PROPS.has(k) && typeof v !== 'function' && v !== undefined && v !== null && v !== false)
    .map(([k, v]) => `${k}=${typeof v === 'object' ? JSON.stringify(v).slice(0, 80) : JSON.stringify(v)}`);
  const handlers = Object.entries(node.props || {}).filter(([, v]) => typeof v === 'function').map(([k]) => k);
  const label = node.type === 'Root' ? null : `${pad}<${node.type}${props.length ? ` ${props.join(' ')}` : ''}${handlers.length ? ` {${handlers.join(',')}}` : ''}>`;
  if (label) lines.push(label);
  for (const c of node.children || []) outline(c, label ? depth + 1 : depth, lines);
  return lines;
}

function findAll(node, pred, acc = []) {
  if (!node) return acc;
  if (pred(node)) acc.push(node);
  for (const c of node.children || []) findAll(c, pred, acc);
  return acc;
}
const textOf = (n) => findAll(n, (x) => x.type === 'String').map((x) => x.props.text).join('');
const settle = async () => { for (let i = 0; i < 40; i += 1) await new Promise((r) => setTimeout(r, 10)); };
const CLICKABLE = new Set(['Button', 'LoadingButton', 'Pressable', 'Link', 'Tab']);

async function render(screen, caseName, fixture, clicks = []) {
  const docs = [];
  let latest = null; // the live tree, with handlers, for clicks
  const errors = [];
  const invoked = [];
  globalThis.self = globalThis;
  globalThis.__bridge = {
    callBridge: async (cmd, data) => {
      if (cmd === 'reconcile') { latest = data.forgeDoc; docs.push(JSON.parse(JSON.stringify(data.forgeDoc))); return undefined; }
      if (cmd === 'onError') { errors.push(String(data?.error?.message || data?.error)); return undefined; }
      if (cmd === 'invoke') {
        invoked.push(data.functionKey);
        if (!(data.functionKey in fixture)) return { error: `(render-ui) no fixture for ${data.functionKey}` };
        return JSON.parse(JSON.stringify(fixture[data.functionKey]));
      }
      if (cmd === 'getContext') return { moduleKey: `records-desk-${screen}`, timezone: 'America/Chicago', locale: 'en-US', extension: {} };
      return undefined;
    },
  };
  const file = path.join(OUT, `${screen}.cjs`);
  const require = createRequire(import.meta.url);
  delete require.cache[file];
  const origError = console.error;
  console.error = (...a) => errors.push(a.map(String).join(' ').slice(0, 400));
  try {
    require(file);
    await settle();
    for (const label of clicks) {
      // A button by its label; a row (Pressable) by the start of its text, e.g. "2. Red light violations".
      const target = findAll(latest, (n) => CLICKABLE.has(n.type) && textOf(n).trim() === label)[0]
        || findAll(latest, (n) => n.type === 'Pressable' && textOf(n).trim().startsWith(label))[0];
      if (!target) { errors.push(`no button labelled "${label}"`); break; }
      if (typeof target.props?.onClick !== 'function') { errors.push(`"${label}" has no onClick`); break; }
      await target.props.onClick();
      await settle();
    }
  } catch (e) {
    errors.push(String(e?.stack || e).slice(0, 600));
  } finally {
    console.error = origError;
  }
  const doc = docs[docs.length - 1];
  const lines = outline(doc);
  const buttons = findAll(doc, (n) => ['Button', 'LoadingButton'].includes(n.type)).map((b) => textOf(b));
  const suffix = clicks.length ? `+${clicks.map((c) => c.toLowerCase().replace(/[^a-z0-9]+/g, '-')).join('+')}` : '';
  const name = `${screen}-${caseName}${suffix}`;
  fs.writeFileSync(path.join(OUT, `${name}.txt`), lines.join('\n'));
  fs.writeFileSync(path.join(OUT, `${name}.json`), JSON.stringify(doc || null));
  return { name, lines, errors, invoked, buttons, renders: docs.length };
}

const cmd = process.argv[2];
if (cmd === 'capture') {
  await capture();
} else if (cmd === 'capture-live') {
  await captureProduction(process.argv[3]);
} else {
  const live = path.join(OUT, 'fixtures-live.json');
  const captured = JSON.parse(fs.readFileSync(fs.existsSync(live) ? live : path.join(OUT, 'fixtures.json'), 'utf8'));
  const fixtures = { ...captured, ...derived(captured) };
  const clicks = process.argv.flatMap((a, i) => (process.argv[i - 1] === '--click' ? [a] : []));
  const wanted = process.argv.slice(2).filter((a, i, all) => !a.startsWith('--') && all[i - 1] !== '--click');
  const cases = wanted.length ? wanted : Object.keys(fixtures);
  for (const s of new Set(cases.map((w) => w.split(':')[0]))) bundle(s);
  let failed = 0;
  for (const w of cases) {
    const [screen, caseName] = w.split(':');
    if (!fixtures[w]) { console.log(`✘ ${w}: no such case`); failed += 1; continue; }
    const r = await render(screen, caseName, fixtures[w], clicks);
    const ok = !r.errors.length && r.lines.length > 0;
    if (!ok) failed += 1;
    console.log(`${ok ? '✔' : '✘'} ${r.name}: ${r.renders} render(s), ${r.lines.length} lines, invoked ${[...new Set(r.invoked)].join(', ') || 'nothing'}; buttons: ${r.buttons.join(' | ')}`);
    for (const e of r.errors) console.log(`    error: ${e}`);
    if (process.argv.includes('--print')) console.log(r.lines.join('\n'));
  }
  process.exit(failed ? 1 : 0); // the panel polls while preparing; don't wait for its timer
}
