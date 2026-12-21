// Project setup from Project settings → Records Desk: turn it on, create the reading room, load sample requests.
// Runs as the admin who clicks (asUser), so it needs no extra rights for the app user.

import { kvs } from '@forge/kvs';
import sampleRequests from '../sample/requests.js';
import readingRoom from '../sample/reading-room.js';
import { ruleFor } from '../core/jurisdictions.js';
import { calendarFor } from '../core/deadlines.js';
import { workingDaysBefore } from '../core/calendar.js';
import { getProject, setProjectProperty, deleteProjectProperty, setIssueProperty, issueExists, sharedLinkType, PROJECT_FLAG, STATE_KEY } from './jira.js';
import { serviceDeskFor, requestTypes, pickRequestType, ensureCustomer, createRequest } from './jsm.js';
import { confluenceAvailable, getSpaceByKey, createSpace, listPages, createPage, datasetPageBody } from './confluence.js';
import { getSettings, saveSettings, setEnabled, localDate } from './settings.js';
import { refreshSources, storeSources, sourcesInfo } from './sources.js';
import { enqueue } from './pipeline.js';
import { UserError } from './work.js';

export const LIVE_SAMPLE = 'letter-6';

async function inBatches(items, size, fn) {
  const out = [];
  for (let i = 0; i < items.length; i += size) out.push(...(await Promise.all(items.slice(i, i + size).map(fn))));
  return out;
}

export async function enableProject(projectId, projectKey, enabled) {
  await setEnabled(projectId, projectKey, enabled);
  if (enabled) {
    await setProjectProperty(projectKey, PROJECT_FLAG, { enabled: true, since: new Date().toISOString() }, 'user');
    await sharedLinkType().catch(() => null);
  } else {
    await deleteProjectProperty(projectKey, PROJECT_FLAG, 'user');
  }
  return getSettings(projectId);
}

/** Create (or adopt) a Confluence space as the reading room. */
export async function setupReadingRoom(projectId, projectKey, { spaceKey, create = true } = {}) {
  if (!(await confluenceAvailable())) throw new UserError('Confluence is not available on this site. Records Desk will keep published records in its own storage instead.');
  const key = String(spaceKey || `${projectKey}ROOM`).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 20);
  if (!key) throw new UserError('Enter a space key.');
  let space = await getSpaceByKey(key);
  if (!space && create) {
    const project = await getProject(projectKey);
    space = await createSpace(key, `${project.name} reading room`.slice(0, 200), 'user');
  }
  if (!space) throw new UserError(`No Confluence space with key ${key}.`);
  const settings = await saveSettings(projectId, { readingRoom: { spaceId: space.id, spaceKey: space.key, name: space.name, url: space.url, homepageId: space.homepageId || null } }, { projectKey });
  return { settings, space };
}

/**
 * Publish the sample open-data entries (City of Chicago Data Portal) as reading-room pages, `limit` pages per call so
 * a call from the settings page stays well inside the 25-second limit. Call again while `remaining` is above zero.
 */
export async function seedReadingRoom(projectId, projectKey, { limit = 8 } = {}) {
  const settings = await getSettings(projectId);
  const entries = readingRoom.entries;
  if (!settings.readingRoom?.spaceId) {
    // No Confluence: keep the published sources in app storage so matching still works.
    await storeSources({ ...settings, projectKey }, entries.map((e) => ({ id: e.id, title: e.title, description: e.description, columns: (e.columns || []).map((c) => c.name), url: e.url, kind: 'dataset', publisher: e.publisher })));
    return { created: 0, remaining: 0, total: entries.length, stored: entries.length };
  }
  const existing = new Set((await listPages(settings.readingRoom.spaceId, { who: 'user' })).map((p) => p.title));
  const missing = entries.filter((e) => !existing.has(e.title));
  const now = missing.slice(0, limit);
  await inBatches(now, 4, (e) => createPage({ spaceId: settings.readingRoom.spaceId, parentId: settings.readingRoom.homepageId, title: e.title, storage: datasetPageBody(e), who: 'user' }));
  const remaining = missing.length - now.length;
  if (remaining) return { created: now.length, remaining, total: entries.length };
  const sources = await refreshSources({ ...settings, projectKey }, 'user');
  return { created: now.length, remaining: 0, total: entries.length, sources: sources.length };
}

function receivedDate(settings, businessDaysAgo) {
  const today = localDate(null, settings.timezone);
  const rule = ruleFor(settings.jurisdiction, today, null);
  const cal = calendarFor(rule, (settings.closures || []).map((c) => c.date || c));
  return workingDaysBefore(cal, today, businessDaysAgo || 0);
}

async function sampleContext(projectKey) {
  const sd = await serviceDeskFor(projectKey);
  if (!sd) throw new UserError(`${projectKey} is not a service project. Records Desk works on Jira Service Management projects.`);
  const type = pickRequestType(await requestTypes(sd.id));
  if (!type) throw new UserError('This service project has no request types.');
  return { sd, type };
}

/**
 * Load the sample requests (real City of Chicago FOIA requests; requesters are fictional example.com addresses).
 * They are created in arrival order with their received dates, then prepared in that order.
 */
/**
 * The sample requests still in the project, as { sampleKey: issueKey }. With `probe`, only a few are checked
 * first (a settings page load), and all of them only when one of those is gone.
 */
async function loadedSamples(projectId, { probe = false } = {}) {
  const done = (await kvs.get(`sample:${projectId}`)) || {};
  const entries = Object.entries(done);
  if (!entries.length) return done;
  if (probe && (await Promise.all(entries.slice(0, 3).map(([, key]) => issueExists(key)))).every(Boolean)) return done;
  const gone = [];
  await inBatches(entries, 5, async ([k, key]) => { if (!(await issueExists(key))) gone.push(k); });
  if (gone.length) {
    for (const k of gone) delete done[k];
    await kvs.set(`sample:${projectId}`, done);
  }
  return done;
}

export async function loadSampleRequests(projectId, projectKey, { limit = 4 } = {}) {
  const settings = await getSettings(projectId);
  if (!settings.enabled) throw new UserError('Turn Records Desk on for this project first.');
  // At the start of a run, sample requests someone has since deleted are forgotten, so they can be loaded again.
  const done = (await kvs.get(`loading:${projectId}`))
    ? (await kvs.get(`sample:${projectId}`)) || {}
    : await loadedSamples(projectId);
  const all = sampleRequests.requests.filter((r) => r.key !== LIVE_SAMPLE);
  const todo = all
    .filter((r) => !done[r.key])
    .sort((a, b) => (b.receivedBusinessDaysAgo || 0) - (a.receivedBusinessDaysAgo || 0))
    .slice(0, limit); // a few per call, so a call from the settings page stays well inside the 25-second limit
  if (!todo.length) return { created: 0, remaining: 0, total: Object.keys(done).length, message: 'The sample requests are already loaded.' };
  const { sd, type } = await sampleContext(projectKey);
  // The trigger leaves these requests alone while the loader prepares them itself, in arrival order.
  await kvs.set(`loading:${projectId}`, Date.now(), { ttl: { value: 5, unit: 'MINUTES' } });
  let finished = false;
  try {
    const customers = new Map();
    await inBatches([...new Map(todo.map((r) => [r.requester.email, r.requester])).values()], 5, async (req) => {
      customers.set(req.email, await ensureCustomer(sd.id, req.email, req.displayName));
    });
    const created = [];
    for (const r of todo) {
      const issue = await createRequest({ serviceDeskId: sd.id, requestTypeId: type.id, summary: r.summary, description: r.description, onBehalfOf: customers.get(r.requester.email), who: 'user' });
      const key = issue.issueKey;
      await setIssueProperty(key, STATE_KEY, { version: 0, received: receivedDate(settings, r.receivedBusinessDaysAgo), receivedSource: 'sample', events: [] });
      done[r.key] = key;
      created.push(key);
      await kvs.set(`sample:${projectId}`, done);
    }
    await enqueue({ type: 'prepareMany', keys: created, projectId }, { projectId });
    const total = Object.keys(done).length;
    const remaining = all.length - total;
    finished = remaining === 0;
    return { created: created.length, remaining, total, keys: created, message: finished ? `${total} sample requests created. Records Desk is preparing them now.` : null };
  } catch (e) {
    finished = true;
    throw e;
  } finally {
    if (finished) await kvs.delete(`loading:${projectId}`);
  }
}

/** The six-item letter, sent now: it arrives like a real request and is prepared the way a new request is. */
export async function sendSampleLetter(projectId, projectKey) {
  const settings = await getSettings(projectId);
  if (!settings.enabled) throw new UserError('Turn Records Desk on for this project first.');
  const r = sampleRequests.requests.find((x) => x.key === LIVE_SAMPLE);
  const { sd, type } = await sampleContext(projectKey);
  const customer = await ensureCustomer(sd.id, r.requester.email, r.requester.displayName, 'user');
  const issue = await createRequest({ serviceDeskId: sd.id, requestTypeId: type.id, summary: r.summary, description: r.description, onBehalfOf: customer, who: 'user' });
  // The app created this request, so Jira's event for it is self-generated and the trigger's ignoreSelf filter drops
  // it. Queue the same job the trigger queues for a request that a person or an email sends.
  await enqueue({ type: 'prepare', issueKey: issue.issueKey, force: false }, { projectId });
  return { key: issue.issueKey, message: `${issue.issueKey} arrived. Open it in a minute: Records Desk prepares it on arrival.` };
}

export async function settingsInfo(projectId, projectKey) {
  const settings = await getSettings(projectId);
  const [confluence, sources, sample] = await Promise.all([
    confluenceAvailable(),
    sourcesInfo({ ...settings, projectKey }),
    kvs.get(`loading:${projectId}`).then((busy) => (busy ? kvs.get(`sample:${projectId}`) : loadedSamples(projectId, { probe: true }))),
  ]);
  const sampleTotal = sampleRequests.requests.filter((r) => r.key !== LIVE_SAMPLE).length;
  return { settings, confluence, sources, sampleLoaded: Object.keys(sample || {}).length, sampleTotal, datasetTotal: readingRoom.entries.length };
}
