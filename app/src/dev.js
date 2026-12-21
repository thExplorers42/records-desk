// Development harness: a web trigger that runs Records Desk's backend operations as the app user, for end-to-end
// tests without a browser. It answers only when the DEV_TOKEN variable is set (development environment) and the
// caller sends it. Not used by the product.

import { runAsApp } from './forge/api.js';
import { getProject } from './forge/jira.js';
import { getSettings, saveSettings } from './forge/settings.js';
import { enableProject, setupReadingRoom, seedReadingRoom, loadSampleRequests, sendSampleLetter, settingsInfo } from './forge/setup.js';
import { prepareIssue, openRequests, enqueue } from './forge/pipeline.js';
import { loadPanel, setOutcome, editItem, sendReply, previewExtension, sendExtension, createSearchTask, release, setReceived } from './forge/work.js';
import { getDueWork, findPublished, findSimilar, explainDeadline, requestBrief, prepareAgain } from './forge/actions.js';
import { refreshSources } from './forge/sources.js';
import { Queue } from '@forge/events';

const ACTIONS = { getDueWork, findPublished, findSimilar, explainDeadline, requestBrief, prepareAgain };

function respond(statusCode, body) {
  return { statusCode, headers: { 'Content-Type': ['application/json'] }, body: JSON.stringify(body) };
}

async function project(key) {
  const p = await getProject(key);
  return { id: String(p.id), key: p.key };
}

const OPS = {
  settings: async ({ projectKey }) => { const p = await project(projectKey); return settingsInfo(p.id, p.key); },
  save: async ({ projectKey, patch }) => { const p = await project(projectKey); return saveSettings(p.id, patch, { projectKey: p.key }); },
  enable: async ({ projectKey, enabled = true }) => { const p = await project(projectKey); return enableProject(p.id, p.key, enabled); },
  setupRoom: async ({ projectKey, spaceKey, create = true }) => { const p = await project(projectKey); return setupReadingRoom(p.id, p.key, { spaceKey, create }); },
  seedRoom: async ({ projectKey }) => { const p = await project(projectKey); return seedReadingRoom(p.id, p.key); },
  refreshRoom: async ({ projectKey }) => { const p = await project(projectKey); const s = await getSettings(p.id); return (await refreshSources({ ...s, projectKey: p.key })).map((x) => ({ title: x.title, url: x.url, kind: x.kind, cols: x.columns.length })); },
  loadSample: async ({ projectKey }) => { const p = await project(projectKey); return loadSampleRequests(p.id, p.key); },
  sendLetter: async ({ projectKey }) => { const p = await project(projectKey); return sendSampleLetter(p.id, p.key); },
  prepare: async ({ key, force = true }) => { const r = await prepareIssue(key, { force }); return { prepared: r.prepared, skipped: r.skipped, state: r.state }; },
  prepareOpen: async ({ projectKey }) => {
    const p = await project(projectKey);
    const reqs = await openRequests([p]);
    const keys = reqs.sort((a, b) => String(a.created).localeCompare(String(b.created))).map((r) => r.issueKey);
    await enqueue({ type: 'prepareMany', keys, force: true, projectId: p.id }, { projectId: p.id });
    return { queued: keys };
  },
  open: async ({ projectKey }) => { const p = await project(projectKey); return (await openRequests([p])).map((r) => ({ key: r.issueKey, summary: r.summary, prepared: Boolean(r.state?.preparedAt), due: r.state?.deadline?.due, counts: r.state?.counts, links: r.state?.links, method: r.state?.method })); },
  panel: ({ key }) => loadPanel(key),
  setOutcome: ({ key, askId, outcome }) => setOutcome(key, askId, outcome, null),
  editItem: ({ key, askId, text, question }) => editItem(key, askId, { text, question }),
  sendReply: ({ key, text }) => sendReply(key, { text }, null),
  setReceived: ({ key, date }) => setReceived(key, date),
  previewExtension: ({ key, reason, until }) => previewExtension(key, { reason, until }),
  sendExtension: ({ key, reason, until }) => sendExtension(key, { reason, until }, null),
  createSearchTask: ({ key, askId }) => createSearchTask(key, askId),
  release: ({ key, publish, title }) => release(key, { publish, title }, null),
  action: ({ name, payload }) => ACTIONS[name](payload || {}),
  pushTest: async ({ variant }) => {
    const q = new Queue({ key: 'records-desk-prepare' });
    const ev = { body: { type: 'noop', variant } };
    if (variant === 'conc') ev.concurrency = { key: 'project-10215', limit: 1 };
    if (variant === 'conc2') ev.concurrency = { key: 'p10215', limit: 1 };
    if (variant === 'conc3') ev.concurrency = { key: 'p10215', limit: 2 };
    try { return await q.push(ev); } catch (e) { return { error: String(e.message || e), name: e.name }; }
  },
};

export async function devHarness(request) {
  const token = process.env.DEV_TOKEN;
  const sent = request?.headers?.['x-dev-token']?.[0] || request?.headers?.['X-Dev-Token']?.[0];
  if (!token || !sent || sent !== token) return respond(404, { error: 'not found' });
  let body = {};
  try { body = JSON.parse(request.body || '{}'); } catch { return respond(400, { error: 'bad json' }); }
  const op = OPS[body.op];
  if (!op) return respond(400, { error: `unknown op ${body.op}`, ops: Object.keys(OPS) });
  const started = Date.now();
  try {
    const result = await runAsApp(() => op(body.args || {}));
    return respond(200, { ok: true, ms: Date.now() - started, result });
  } catch (e) {
    return respond(200, { ok: false, ms: Date.now() - started, error: String(e?.message || e), status: e?.status || null, stack: String(e?.stack || '').split('\n').slice(0, 6) });
  }
}
