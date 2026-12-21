// Development harness: a web trigger that runs Records Desk's backend operations as the app user, for end-to-end
// tests without a browser. It answers only when the DEV_TOKEN variable is set (development environment) and the
// caller sends it. Not used by the product.

import { runAsApp } from './forge/api.js';
import { getProject } from './forge/jira.js';
import { getSettings, saveSettings } from './forge/settings.js';
import { enableProject, setupReadingRoom, seedReadingRoom, loadSampleRequests, sendSampleLetter, settingsInfo } from './forge/setup.js';
import { prepareIssue, openRequests, enqueue } from './forge/pipeline.js';
import { serviceDeskFor, requestTypes, pickRequestType, ensureCustomer, createRequest } from './forge/jsm.js';
import { loadPanel, setOutcome, editItem, sendReply, previewExtension, sendExtension, createSearchTask, release, setReceived } from './forge/work.js';
import { getDueWork, findPublished, findSimilar, explainDeadline, requestBrief, prepareAgain } from './forge/actions.js';
import { refreshSources } from './forge/sources.js';
import { modelSplit } from './forge/llm.js';
import { loadToday, buildResolver } from './resolvers.js';

const ACTIONS = { getDueWork, findPublished, findSimilar, explainDeadline, requestBrief, prepareAgain };
const RESOLVE = buildResolver();
const MODULES = { panel: 'records-desk-panel', today: 'records-desk-today', settings: 'records-desk-settings' };

function respond(statusCode, body) {
  return { statusCode, headers: { 'Content-Type': ['application/json'] }, body: JSON.stringify(body) };
}

async function project(key) {
  const p = await getProject(key);
  return { id: String(p.id), key: p.key };
}

// The harness acts as the app, and the trigger ignores the app's own events (ignoreSelf), so a request the harness
// sends is queued here exactly as the trigger queues one that a person or an email sends.
async function arrive(p, issueKey) {
  await enqueue({ type: 'prepare', issueKey, force: false }, { projectId: p.id });
}

const OPS = {
  settings: async ({ projectKey }) => { const p = await project(projectKey); return settingsInfo(p.id, p.key); },
  save: async ({ projectKey, patch }) => { const p = await project(projectKey); return saveSettings(p.id, patch, { projectKey: p.key }); },
  enable: async ({ projectKey, enabled = true }) => { const p = await project(projectKey); return enableProject(p.id, p.key, enabled); },
  setupRoom: async ({ projectKey, spaceKey, create = true }) => { const p = await project(projectKey); return setupReadingRoom(p.id, p.key, { spaceKey, create }); },
  seedRoom: async ({ projectKey }) => { const p = await project(projectKey); let r; do { r = await seedReadingRoom(p.id, p.key); } while (r.remaining); return r; },
  refreshRoom: async ({ projectKey }) => { const p = await project(projectKey); const s = await getSettings(p.id); return (await refreshSources({ ...s, projectKey: p.key })).map((x) => ({ title: x.title, url: x.url, kind: x.kind, cols: x.columns.length })); },
  loadSample: async ({ projectKey }) => { const p = await project(projectKey); const keys = []; let r; do { r = await loadSampleRequests(p.id, p.key); keys.push(...(r.keys || [])); } while (r.remaining); return { ...r, keys }; },
  sendLetter: async ({ projectKey }) => { const p = await project(projectKey); const r = await sendSampleLetter(p.id, p.key); await arrive(p, r.key); return r; },
  // The film's last request: someone else asks for footage that was just released and published. Written for the
  // demo in the City log's own style (not a logged request); disclosed in submission/DEMO-SCRIPT.md.
  sendFollowUp: async ({ projectKey }) => {
    const p = await project(projectKey);
    const sd = await serviceDeskFor(p.key);
    const type = pickRequestType(await requestTypes(sd.id));
    const who = await ensureCustomer(sd.id, 'records-desk-demo-followup@example.com', 'Insurance adjuster (demo)', 'user');
    const issue = await createRequest({ serviceDeskId: sd.id, requestTypeId: type.id, summary: 'Red light camera video, Fullerton & Narragansett', description: 'Requesting the red light camera video for Fullerton Ave and Narragansett Ave on September 16, 2019, between 4:00 and 4:30 AM, for an insurance claim.', onBehalfOf: who, who: 'user' });
    await arrive(p, issue.issueKey);
    return { key: issue.issueKey };
  },
  // Try the split prompt on any text without reading or writing the cache.
  split: async ({ summary = '', text }) => modelSplit({ hash: 'dev', summary, text, cache: false }),
  prepare: async ({ key, force = true }) => { const r = await prepareIssue(key, { force }); return { prepared: r.prepared, skipped: r.skipped, refreshed: r.refreshed, state: r.state }; },
  prepareOpen: async ({ projectKey }) => {
    const p = await project(projectKey);
    const reqs = await openRequests([p]);
    const keys = reqs.sort((a, b) => String(a.created).localeCompare(String(b.created))).map((r) => r.issueKey);
    await enqueue({ type: 'prepareMany', keys, force: true, projectId: p.id }, { projectId: p.id });
    return { queued: keys };
  },
  open: async ({ projectKey }) => { const p = await project(projectKey); return (await openRequests([p])).map((r) => ({ key: r.issueKey, summary: r.summary, prepared: Boolean(r.state?.preparedAt), due: r.state?.deadline?.due, counts: r.state?.counts, links: r.state?.links, method: r.state?.method })); },
  panel: ({ key }) => loadPanel(key),
  today: async ({ projectKey }) => loadToday(await project(projectKey)),
  setOutcome: ({ key, askId, outcome }) => setOutcome(key, askId, outcome, null),
  editItem: ({ key, askId, text, question }) => editItem(key, askId, { text, question }),
  sendReply: ({ key, text }) => sendReply(key, { text }, null),
  setReceived: ({ key, date }) => setReceived(key, date),
  previewExtension: ({ key, reason, until }) => previewExtension(key, { reason, until }),
  sendExtension: ({ key, reason, until }) => sendExtension(key, { reason, until }, null),
  createSearchTask: ({ key, askId }) => createSearchTask(key, askId),
  release: ({ key, publish, title }) => release(key, { publish, title }, null),
  action: ({ name, payload }) => ACTIONS[name](payload || {}),
  // A resolver call exactly as a screen makes it (scripts/render-ui.mjs captures screen data with this).
  resolve: async ({ screen, functionKey, payload = {}, issueKey, projectKey }) => {
    const p = await project(projectKey || String(issueKey).split('-')[0]);
    const extension = issueKey ? { issue: { key: issueKey }, project: p } : { project: p };
    return RESOLVE({ call: { functionKey, payload }, context: { moduleKey: MODULES[screen], extension } }, {});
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
