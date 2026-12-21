// UI resolvers. The issue, project and module come from the platform context, never from the browser.

import * as resolverPkg from '@forge/resolver';

// @forge/resolver is CommonJS; under ESM interop the class may sit on .default or .default.default.
const Resolver = [resolverPkg.default?.default, resolverPkg.default, resolverPkg].find((x) => typeof x === 'function');
import { formatDate } from './core/deadlines.js';
import { jurisdictionOptions, getJurisdiction, ruleFor } from './core/jurisdictions.js';
import { todayRow, sharedGroups } from './core/view.js';
import { searchIssues, SEARCH_KEY, SEARCH_LABEL } from './forge/jira.js';
import { getSettings, saveSettings, coreSettings, localDate, enabledProjects } from './forge/settings.js';
import { refreshSources } from './forge/sources.js';
import { openRequests, enqueue } from './forge/pipeline.js';
import {
  UserError, loadPanel, setOutcome, editItem, saveReply, sendReply, setReceived, setTrack, setStopped, requestPrepare,
  previewExtension, sendExtension, createSearchTask, release,
} from './forge/work.js';
import { enableProject, setupReadingRoom, seedReadingRoom, loadSampleRequests, sendSampleLetter, settingsInfo } from './forge/setup.js';
import { listSpaces } from './forge/confluence.js';

const PANEL = 'records-desk-panel';
const TODAY = 'records-desk-today';
const SETTINGS = 'records-desk-settings';

function issueKeyOf(context) {
  const key = context?.extension?.issue?.key;
  if (!key) throw new UserError('Open a request to use Records Desk.');
  return key;
}

function projectOf(context) {
  const p = context?.extension?.project;
  if (!p?.id || !p?.key) throw new UserError('Open a project to use Records Desk.');
  return { id: String(p.id), key: p.key };
}

function only(context, ...modules) {
  const m = context?.moduleKey;
  if (!modules.includes(m)) throw new UserError('This action is not available here.');
}

function define(resolver, name, fn) {
  resolver.define(name, async ({ payload, context }) => {
    try {
      return await fn(payload || {}, context);
    } catch (e) {
      if (e instanceof UserError) return { error: e.message };
      console.error(`records-desk: ${name} failed`, String(e?.stack || e).slice(0, 1500));
      const status = e?.status ? ` (${e.status})` : '';
      return { error: `Something went wrong${status}. Try again, or check the app logs.` };
    }
  });
}

export async function loadToday(project) {
  const settings = await getSettings(project.id);
  if (!settings.enabled) return { enabled: false };
  const today = localDate(null, settings.timezone);
  const core = coreSettings(settings);
  const requests = await openRequests([project]);
  const rows = requests.filter((r) => r.state?.asks && !r.state.stopped).map((r) => ({ ...todayRow({ issue: { key: r.issueKey, summary: r.summary }, state: r.state, settings: core, today }), created: r.created }));
  const byDue = (a, b) => String(a.due || '9999').localeCompare(String(b.due || '9999'));
  // Once every item has its answer the clock no longer matters: answered requests leave "Due soon" and "Overdue".
  const live = rows.filter((r) => r.stage !== 'answered');
  const dueSoon = live.filter((r) => r.due && r.daysLeft !== null && r.daysLeft <= 5).sort(byDue);
  const answered = rows.filter((r) => r.stage === 'answered').sort(byDue);
  const ready = rows.filter((r) => r.stage === 'ready').sort(byDue);
  const waiting = rows.filter((r) => r.stage === 'waiting').sort(byDue);
  const weekAgo = new Date(Date.now() - 7 * 86400000).toISOString();
  const lookalikes = rows.filter((r) => r.links.length && String(r.created) >= weekAgo).sort(byDue);
  const tasks = await searchIssues(`project = "${project.key}" AND labels = "${SEARCH_LABEL}" AND statusCategory != Done ORDER BY duedate ASC`, { fields: ['summary', 'duedate', 'status'], properties: [SEARCH_KEY], limit: 50 });
  const started = tasks.map((t) => {
    const p = t.properties?.[SEARCH_KEY] || {};
    const open = (p.waiting || []).filter((w) => !p.released?.[w.issueKey]);
    return { key: t.key, summary: t.fields.summary, due: t.fields.duedate, dueLabel: t.fields.duedate ? formatDate(t.fields.duedate) : '', waiting: open.map((w) => w.issueKey), status: t.fields.status?.name };
  });
  // Requests that share an item before anyone has created its search task: the search is waiting to start.
  const notStarted = sharedGroups(requests).filter((g) => !g.task).map((g) => ({
    key: null, summary: g.label, due: g.due, dueLabel: g.dueLabel, waiting: g.waiting, items: g.items, status: null,
  }));
  const searches = [...started, ...notStarted].sort(byDue);
  return {
    enabled: true,
    today: formatDate(today),
    office: settings.office,
    law: getJurisdiction(settings.jurisdiction).shortName,
    counts: {
      open: rows.length,
      dueSoon: dueSoon.length,
      overdue: live.filter((r) => r.daysLeft !== null && r.daysLeft < 0).length,
      // Only replies that answer every item; partial answers and acknowledgements are in "To send" but not counted here.
      answers: ready.filter((r) => r.replyKind === 'answer').length,
      actToday: live.filter((r) => r.actToday).length,
      ready: ready.length,
      waiting: waiting.length,
      searches: searches.length,
      answered: answered.length,
    },
    extendable: Boolean(getJurisdiction(settings.jurisdiction).extension),
    dueSoon,
    ready,
    waiting,
    searches,
    lookalikes,
    answered,
  };
}

export function buildResolver() {
  const resolver = new Resolver();

  // ---- Issue panel ----
  define(resolver, 'panel.load', (_, c) => loadPanel(issueKeyOf(c)));
  define(resolver, 'panel.setOutcome', (p, c) => { only(c, PANEL); return setOutcome(issueKeyOf(c), p.askId, p.outcome, c.accountId); });
  define(resolver, 'panel.editItem', (p, c) => { only(c, PANEL); return editItem(issueKeyOf(c), p.askId, { text: p.text, question: p.question, label: p.label }); });
  define(resolver, 'panel.saveReply', (p, c) => { only(c, PANEL); return saveReply(issueKeyOf(c), p.text); });
  define(resolver, 'panel.sendReply', (p, c) => { only(c, PANEL); return sendReply(issueKeyOf(c), { text: p.text }, c.accountId); });
  define(resolver, 'panel.setReceived', (p, c) => { only(c, PANEL); return setReceived(issueKeyOf(c), p.date); });
  define(resolver, 'panel.setTrack', (p, c) => { only(c, PANEL); return setTrack(issueKeyOf(c), p.track || null); });
  define(resolver, 'panel.stop', (_, c) => { only(c, PANEL); return setStopped(issueKeyOf(c), true); });
  define(resolver, 'panel.resume', (_, c) => { only(c, PANEL); return setStopped(issueKeyOf(c), false); });
  define(resolver, 'panel.prepareAgain', async (_, c) => {
    only(c, PANEL);
    const key = issueKeyOf(c);
    await requestPrepare(key, projectOf(c).id, { force: true });
    return loadPanel(key);
  });
  define(resolver, 'panel.previewExtension', (p, c) => { only(c, PANEL); return previewExtension(issueKeyOf(c), { reason: p.reason, until: p.until }); });
  define(resolver, 'panel.sendExtension', (p, c) => { only(c, PANEL); return sendExtension(issueKeyOf(c), { reason: p.reason, until: p.until, text: p.text }, c.accountId); });
  define(resolver, 'panel.createSearchTask', (p, c) => { only(c, PANEL); return createSearchTask(issueKeyOf(c), p.askId); });
  define(resolver, 'panel.release', (p, c) => { only(c, PANEL); return release(issueKeyOf(c), { publish: Boolean(p.publish), title: p.title }, c.accountId); });

  // ---- Today (queue page) ----
  define(resolver, 'today.load', (_, c) => { only(c, TODAY); return loadToday(projectOf(c)); });

  // ---- Project settings ----
  define(resolver, 'settings.load', async (_, c) => {
    only(c, SETTINGS);
    const project = projectOf(c);
    const info = await settingsInfo(project.id, project.key);
    const others = (await enabledProjects()).filter((p) => p.id !== project.id).map((p) => p.key);
    return { project, ...info, jurisdictions: jurisdictionOptions().map((j) => ({ ...j, ...describeLaw(j.id) })), otherProjects: others };
  });
  define(resolver, 'settings.save', async (p, c) => {
    only(c, SETTINGS);
    const project = projectOf(c);
    return { settings: await saveSettings(project.id, p, { projectKey: project.key }) };
  });
  define(resolver, 'settings.enable', async (p, c) => {
    only(c, SETTINGS);
    const project = projectOf(c);
    return { settings: await enableProject(project.id, project.key, Boolean(p.enabled)) };
  });
  define(resolver, 'settings.spaces', async (_, c) => { only(c, SETTINGS); return { spaces: await listSpaces() }; });
  define(resolver, 'settings.setupReadingRoom', async (p, c) => {
    only(c, SETTINGS);
    const project = projectOf(c);
    const r = await setupReadingRoom(project.id, project.key, { spaceKey: p.spaceKey, create: p.create !== false });
    return { settings: r.settings, message: `Reading room: ${r.space.name} (${r.space.key}).` };
  });
  define(resolver, 'settings.seedReadingRoom', async (_, c) => {
    only(c, SETTINGS);
    const project = projectOf(c);
    const r = await seedReadingRoom(project.id, project.key);
    if (r.remaining) return r; // the page calls again and shows progress
    return { ...r, message: r.stored ? `${r.stored} published datasets stored.` : `Reading room ready: ${r.sources} published records.` };
  });
  define(resolver, 'settings.refreshReadingRoom', async (_, c) => {
    only(c, SETTINGS);
    const project = projectOf(c);
    const settings = await getSettings(project.id);
    const list = await refreshSources({ ...settings, projectKey: project.key }, 'user');
    return { count: list.length, message: `${list.length} published records found in the reading room.` };
  });
  define(resolver, 'settings.loadSample', async (_, c) => { only(c, SETTINGS); const project = projectOf(c); return loadSampleRequests(project.id, project.key); });
  define(resolver, 'settings.sendSampleLetter', async (_, c) => { only(c, SETTINGS); const project = projectOf(c); return sendSampleLetter(project.id, project.key); });
  define(resolver, 'settings.prepareOpen', async (_, c) => {
    only(c, SETTINGS);
    const project = projectOf(c);
    const requests = await openRequests([project]);
    const keys = requests.filter((r) => !r.state?.stopped).sort((a, b) => String(a.created).localeCompare(String(b.created))).map((r) => r.issueKey);
    if (keys.length) await enqueue({ type: 'prepareMany', keys, force: true, projectId: project.id }, { projectId: project.id });
    return { count: keys.length, message: keys.length ? `Preparing ${keys.length} open request${keys.length === 1 ? '' : 's'}. This takes about a minute.` : 'There are no open requests.' };
  });

  return resolver.getDefinitions();
}

/** Plain-language description of a jurisdiction's rule for the settings page. */
function describeLaw(id) {
  const j = ruleFor(id, new Date().toISOString().slice(0, 10));
  const d = j.deadline;
  const unit = d?.dayType === 'calendar' ? 'calendar days' : d?.dayType === 'working' ? 'working days' : 'business days';
  const clar = { none: 'Asking for clarification does not stop the clock.', pause: 'Asking for clarification pauses the clock until the requester answers.', restart: 'Asking for clarification restarts the clock when the requester answers.', start_on_receipt: 'The clock starts when the clarification arrives.' }[j.clarification?.effect || 'none'];
  return {
    rule: d?.days ? `Respond within ${d.days} ${unit} (${d.citation}).` : `No fixed number of days (${d?.citation || j.citation}); Records Desk uses your office target.`,
    clarification: clar,
    extension: j.extension ? (j.extension.days ? `One extension of ${j.extension.days} ${j.extension.dayType === 'calendar' ? 'calendar days' : j.extension.dayType === 'working' ? 'working days' : 'business days'} (${j.extension.citation}).` : `Extension to a date the office sets (${j.extension.citation}).`) : 'No extension.',
    referral: j.referral?.allowed ? `Published records can be answered with a link (${j.referral.citation}).` : 'The law does not mention answering with a link to published records.',
    verifyNote: j.verifyNotes || null,
    sourceUrl: j.sourceUrl || null,
    tracks: (j.tracks || []).map((t) => t.label),
  };
}
