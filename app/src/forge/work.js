// What a clerk does from the panel. Anything a requester sees is sent as the clerk (asUser) after a click.

import { kvs } from '@forge/kvs';
import { blocksToAdf, textToAdf } from '../core/adf.js';
import { formatDate } from '../core/deadlines.js';
import { ruleFor, getJurisdiction } from '../core/jurisdictions.js';
import { replyFor } from '../core/prepare.js';
import { extensionNotice, releaseNotice, noRecordsNotice, toText } from '../core/letters.js';
import { clarificationQuestion, OUTCOMES } from '../core/outcomes.js';
import { sameRecordsGroup, searchChoice, earliestDue } from '../core/state.js';
import { askPeriod } from '../core/coverage.js';
import { anchorTitle } from '../core/similarity.js';
import { fingerprint } from '../core/text.js';
import { panelView, daysPhrase, toneFor } from '../core/view.js';
import { daysLeft, computeDeadline } from '../core/deadlines.js';
import {
  getIssue, addComment, createIssue, getProject, taskIssueType, sharedLinkType, linkIssues, linkedKeys, searchIssues,
  setIssueProperty, transitionTo, downloadAttachment, STATE_KEY, SEARCH_KEY, SEARCH_LABEL,
} from './jira.js';
import { serviceDeskFor, attachPublicly } from './jsm.js';
import { createPage, updatePage, attachToPage, releasePageBody } from './confluence.js';
import { getSettings, coreSettings, localDate, enabledProjects } from './settings.js';
import { refreshSources } from './sources.js';
import { enqueue, prepareIssue, saveState, applyDeadline, openRequests, isSearchTask, recheckAsk } from './pipeline.js';

export class UserError extends Error {}

const ISSUE_FIELDS = ['summary', 'description', 'created', 'project', 'issuetype', 'status', 'duedate', 'reporter', 'labels', 'issuelinks', 'attachment'];

async function load(issueKey) {
  const issue = await getIssue(issueKey, { fields: ISSUE_FIELDS });
  const settings = await getSettings(issue.fields.project.id);
  return { issue, settings, state: issue.properties?.[STATE_KEY] || null, search: issue.properties?.[SEARCH_KEY] || null };
}

function today(settings) {
  return localDate(null, settings.timezone);
}

/** Requests that point at one of ours ("shares records with"), found through Jira's own links. */
async function sharedByFor(issue, state) {
  const keys = [...linkedKeys(issue)];
  if (!keys.length || !state?.asks?.length) return [];
  const linked = await searchIssues(`key in (${keys.map((k) => `"${k}"`).join(',')}) AND statusCategory != Done`, { fields: ['summary'], properties: [STATE_KEY], limit: 50 });
  const ours = new Set(state.asks.map((a) => a.id));
  const out = [];
  for (const i of linked) {
    for (const a of i.properties?.[STATE_KEY]?.asks || []) {
      if (a.outcome === 'shared' && a.shared?.issueKey === issue.key && ours.has(a.shared.askId)) out.push({ forAskId: a.shared.askId, issueKey: i.key, n: a.n });
    }
  }
  return out;
}

async function view(issue, state, settings) {
  const sharedBy = await sharedByFor(issue, state).catch(() => []);
  const v = panelView({
    issue: { key: issue.key, summary: issue.fields.summary, duedate: issue.fields.duedate, status: issue.fields.status?.name },
    state,
    settings: coreSettings(settings),
    today: today(settings),
    sharedBy,
  });
  v.office = settings.office;
  v.readingRoom = Boolean(settings.readingRoom?.spaceId);
  return v;
}

// ---- Panel ---------------------------------------------------------------------------------------------------

export async function loadPanel(issueKey) {
  const { issue, settings, state } = await load(issueKey);
  if (!settings.enabled) return { kind: 'off', key: issueKey };
  if (isSearchTask(issue)) return searchView(issue, settings);
  if (issue.fields.issuetype?.subtask) return { kind: 'subtask', key: issueKey };
  const preparing = await kvs.get(`preparing:${issueKey}`);
  if (!state || !state.preparedAt) {
    if (!preparing) await requestPrepare(issueKey, issue.fields.project.id, { force: false });
    return { kind: 'request', key: issueKey, prepared: false, preparing: true };
  }
  const v = await view(issue, state, settings);
  v.preparing = Boolean(preparing);
  return v;
}

export async function requestPrepare(issueKey, projectId, { force = true } = {}) {
  await kvs.set(`preparing:${issueKey}`, Date.now(), { ttl: { value: 3, unit: 'MINUTES' } });
  await enqueue({ type: 'prepare', issueKey, force }, { projectId });
}

async function mutate(issueKey, fn) {
  const { issue, settings, state } = await load(issueKey);
  if (!state?.asks) throw new UserError('This request has not been prepared yet.');
  const result = await fn({ issue, settings, state });
  const saved = await saveState(issueKey, state);
  const v = await view(issue, saved, settings);
  // A change that queued a fresh preparation (turning a request back on) shows "updating…" until the job is done.
  v.preparing = Boolean(await kvs.get(`preparing:${issueKey}`));
  return result ? { ...v, message: result.message || null } : v;
}

function findAsk(state, askId) {
  const a = state.asks.find((x) => x.id === askId);
  if (!a) throw new UserError('That item no longer exists. Prepare the request again.');
  return a;
}

export function setOutcome(issueKey, askId, outcome, accountId) {
  if (!OUTCOMES.includes(outcome)) throw new UserError('Unknown outcome.');
  return mutate(issueKey, ({ state }) => {
    const a = findAsk(state, askId);
    if (outcome === 'published' && !a.source) {
      const ref = a.partial || a.helpful || a.candidate || (a.related || []).find((r) => r.kind === 'source');
      if (!ref) throw new UserError('Nothing published matches this item, so it cannot be answered with a link.');
      a.source = { id: ref.id, title: ref.title, url: ref.url, kind: ref.kind, verdict: 'clerk', reasons: ref.reasons || [] };
    }
    if (outcome === 'clarify' && !a.question) a.question = clarificationQuestion(a, a.missing || ['the kind of record', 'a period']);
    if (outcome === 'done') a.doneNote = a.doneNote || 'We have responded to this item.';
    a.outcome = outcome;
    a.edited = true;
    a.why = 'Set by a clerk.';
    a.editedBy = accountId || null;
    state.replyEdited = null;
  });
}

export function editItem(issueKey, askId, { text, question, label }) {
  return mutate(issueKey, async ({ issue, settings, state }) => {
    const a = findAsk(state, askId);
    if (typeof question === 'string') a.question = question.trim().slice(0, 1000) || a.question;
    if (typeof label === 'string' && label.trim()) a.label = label.trim().slice(0, 120);
    if (typeof text === 'string' && text.trim() && text.trim() !== a.text) {
      // New wording (often the requester's clarification): check it again against published records and requests.
      await recheckAsk(issue, settings, state, a, text.trim().slice(0, 2000));
    }
    state.replyEdited = null;
  });
}

export function saveReply(issueKey, text) {
  return mutate(issueKey, ({ issue, settings, state }) => {
    const generated = toText(replyFor(state, { key: issue.key, summary: issue.fields.summary }, coreSettings(settings)));
    state.replyEdited = text && text.trim() && text.trim() !== generated.trim() ? text.slice(0, 20000) : null;
  });
}

export async function setReceived(issueKey, date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) throw new UserError('Pick a date.');
  const { issue, settings } = await load(issueKey);
  if (date > today(settings)) throw new UserError('The received date cannot be in the future.');
  await prepareIssue(issueKey, { force: true, inline: true, received: date, receivedSource: 'clerk' });
  const { state } = await load(issueKey);
  await addComment(issueKey, blocksToAdf([{ type: 'p', text: `Received date set to ${formatDate(date)}. Due ${state.deadline?.due ? formatDate(state.deadline.due) : 'date recalculated'}.` }]), { internal: true }).catch(() => {});
  return view(issue, state, settings);
}

export function setTrack(issueKey, track) {
  return mutate(issueKey, async ({ issue, settings, state }) => {
    const j = getJurisdiction(state.jurisdiction);
    if (track && !(j.tracks || []).some((t) => t.id === track)) throw new UserError('Unknown track.');
    state.track = track || null;
    const { before, after } = await applyDeadline(issue, state, settings);
    if (before !== after) {
      const label = track ? (j.tracks || []).find((t) => t.id === track)?.label : 'a standard request';
      await addComment(issue.key, blocksToAdf([{ type: 'p', text: `Handled as ${label}. Due ${after ? formatDate(after) : '—'} (was ${before ? formatDate(before) : '—'}).` }]), { internal: true }).catch(() => {});
    }
  });
}

export function setStopped(issueKey, stopped) {
  return mutate(issueKey, async ({ issue, state }) => {
    state.stopped = Boolean(stopped);
    if (!stopped) await requestPrepare(issue.key, issue.fields.project.id, { force: true });
  });
}

/** Send the reply to the requester as the clerk. Clarification questions in it pause or restart the clock. */
export async function sendReply(issueKey, { text } = {}, accountId) {
  return mutate(issueKey, async ({ issue, settings, state }) => {
    if (state.stopped) throw new UserError('Turn One Search back on for this request first.');
    const request = { key: issue.key, summary: issue.fields.summary };
    const blocks = replyFor(state, request, coreSettings(settings));
    const generated = toText(blocks);
    const body = text && text.trim() && text.trim() !== generated.trim() ? textToAdf(text) : (state.replyEdited ? textToAdf(state.replyEdited) : blocksToAdf(blocks));
    await addComment(issue.key, body, { internal: false, who: 'user' });
    const now = new Date().toISOString();
    const day = today(settings);
    const items = state.asks.filter((a) => a.outcome !== 'done').map((a) => a.n);
    state.sent = [...(state.sent || []), { at: now, by: accountId || null, kind: 'reply', items }];
    const clarify = state.asks.some((a) => a.outcome === 'clarify');
    for (const a of state.asks) {
      if (a.outcome === 'published') {
        a.outcome = 'done';
        a.doneNote = `Referred to ${a.source?.title || 'the published records'} on ${formatDate(day)}.`;
        a.why = a.doneNote;
      }
    }
    let message = 'Reply sent.';
    if (clarify) {
      state.events = [...(state.events || []), { type: 'clarification_requested', date: day }];
      const { after } = await applyDeadline(issue, state, settings);
      const effect = ruleFor(state.jurisdiction, state.received, state.track).clarification?.effect;
      message = effect === 'none' ? 'Reply sent. The due date does not change while you wait for the answer.' : `Reply sent. ${after ? `Due ${formatDate(after)}.` : 'The clock waits for the requester\'s answer.'}`;
      await transitionTo(issue.key, { names: ['Waiting for customer'] }, 'user').catch(() => null);
    }
    state.replyEdited = null;
    return { message };
  });
}

export async function previewExtension(issueKey, { reason, until } = {}) {
  const { issue, settings, state } = await load(issueKey);
  if (!state?.deadline) throw new UserError('This request has not been prepared yet.');
  const trial = JSON.parse(JSON.stringify(state));
  trial.events = [...(trial.events || []), { type: 'extended', date: today(settings), until: until || undefined }];
  const rule = ruleFor(trial.jurisdiction, trial.received, trial.track);
  const d = computeDeadline(rule, trial.received, trial.events, { closures: coreSettings(settings).closures, targetDays: settings.targetDays || 10 });
  const last = d.steps[d.steps.length - 1];
  const applied = d.extended;
  const needsDate = Boolean(rule.extension && !rule.extension.days);
  return {
    applied,
    needsDate,
    newDue: applied ? d.due : null,
    newDueLabel: applied && d.due ? formatDate(d.due) : null,
    step: last?.text || null,
    citation: rule.extension?.citation || null,
    noticeRule: rule.extension?.notice || null,
    text: applied ? toText(extensionNotice({ rule, deadline: d, reason: reason || null, office: settings.office })) : null,
    key: issue.key,
  };
}

export async function sendExtension(issueKey, { reason, until, text } = {}, accountId) {
  const preview = await previewExtension(issueKey, { reason, until });
  if (!preview.applied) throw new UserError(preview.needsDate && !until ? 'Choose the date you will respond by.' : (preview.step || 'The extension cannot be applied.'));
  return mutate(issueKey, async ({ issue, settings, state }) => {
    const body = text && text.trim() ? textToAdf(text) : textToAdf(preview.text);
    await addComment(issue.key, body, { internal: false, who: 'user' });
    state.events = [...(state.events || []), { type: 'extended', date: today(settings), until: until || undefined, reason: reason || undefined }];
    await applyDeadline(issue, state, settings);
    state.sent = [...(state.sent || []), { at: new Date().toISOString(), by: accountId || null, kind: 'extension', items: [] }];
    return { message: `Extension sent. Due ${formatDate(state.deadline.due)}.` };
  });
}

// ---- Shared searches -----------------------------------------------------------------------------------------

// The task, the plan and any page published say which records: place, date and time, not only "video footage".
const searchTitle = (ask) => anchorTitle(ask.label || ask.text, fingerprint(ask.text || ''));

/** What createSearchTask would do for a request, without doing it (the Rovo action shows this first). */
export async function planSearch(issueKey, n) {
  const { state } = await load(issueKey);
  if (!state?.asks) return { message: 'This request has not been prepared yet.' };
  const requests = await openRequests(await enabledProjects());
  const others = requests.filter((r) => r.issueKey !== issueKey).map((r) => ({ issueKey: r.issueKey, state: r.state }));
  const choice = searchChoice(issueKey, state, [{ issueKey, state }, ...others], n);
  return choice.ask ? { ...choice, title: searchTitle(choice.ask) } : choice;
}

export async function createSearchTask(issueKey, askId) {
  const { issue, settings, state } = await load(issueKey);
  if (!state?.asks) throw new UserError('This request has not been prepared yet.');
  const ask = findAsk(state, askId);
  const projects = await enabledProjects();
  const requests = await openRequests(projects);
  const group = sameRecordsGroup(issueKey, askId, requests.map((r) => ({ issueKey: r.issueKey, state: r.issueKey === issueKey ? state : r.state })));
  const existing = group.find((g) => g.searchTask);
  if (existing) {
    if (!ask.searchTask) {
      ask.searchTask = existing.searchTask;
      await saveState(issueKey, state);
    }
    return { taskKey: existing.searchTask, existed: true, view: await view(issue, state, settings) };
  }
  const project = await getProject(issue.fields.project.key);
  const type = taskIssueType(project);
  if (!type) throw new UserError('This project has no task issue type for search tasks.');
  const due = earliestDue(group);
  const title = searchTitle(ask);
  const summary = `Search: ${title}`.slice(0, 250);
  const desc = [
    { type: 'p', text: `Records to gather: ${ask.text}` },
    { type: 'p', text: `${group.length} request${group.length === 1 ? ' is' : 's are'} waiting for these records. Each keeps its own due date and gets its own reply when you release them.` },
    ...group.map((g) => ({ type: 'p', text: `${g.issueKey} item ${g.n}${g.due ? `, due ${formatDate(g.due)}` : ''}: "${String(g.quote || g.text).slice(0, 300)}"` })),
    { type: 'p', text: 'Attach the records to this task, then open One Search on this task and choose Release.' },
  ];
  const waiting = group.map((g) => ({ issueKey: g.issueKey, askId: g.askId, n: g.n, due: g.due }));
  const fields = { project: { id: project.id }, issuetype: { id: type.id }, summary, description: blocksToAdf(desc), labels: [SEARCH_LABEL] };
  if (due) fields.duedate = due;
  const created = await createIssue(fields, { who: 'user' });
  const taskKey = created.key;
  await setIssueProperty(taskKey, SEARCH_KEY, { version: 1, label: title, text: ask.text, waiting, createdFrom: issueKey, createdAt: new Date().toISOString(), released: {} });
  const linkType = await sharedLinkType();
  for (const g of group) await linkIssues(g.issueKey, taskKey, linkType).catch((e) => console.warn('records-desk: link task', String(e.message || e).slice(0, 200)));
  // Record the task on every waiting request.
  for (const g of group) {
    const st = g.issueKey === issueKey ? state : requests.find((r) => r.issueKey === g.issueKey)?.state;
    const a = st?.asks?.find((x) => x.id === g.askId);
    if (!a) continue;
    a.searchTask = taskKey;
    if (g.issueKey !== issueKey) await saveState(g.issueKey, st).catch((e) => console.warn('records-desk: save waiting', String(e.message || e).slice(0, 200)));
  }
  await saveState(issueKey, state);
  console.log('records-desk: search task', JSON.stringify({ taskKey, waiting: waiting.map((w) => w.issueKey), due }));
  return { taskKey, existed: false, view: await view(issue, state, settings) };
}

async function waitingStatus(prop, settings) {
  const keys = [...new Set((prop.waiting || []).map((w) => w.issueKey))];
  if (!keys.length) return [];
  const issues = await searchIssues(`key in (${keys.map((k) => `"${k}"`).join(',')})`, { fields: ['summary', 'status', 'duedate', 'reporter'], properties: [STATE_KEY], limit: 50 });
  const byKey = new Map(issues.map((i) => [i.key, i]));
  const t = today(settings);
  return (prop.waiting || []).map((w) => {
    const i = byKey.get(w.issueKey);
    const st = i?.properties?.[STATE_KEY];
    const a = st?.asks?.find((x) => x.id === w.askId);
    const due = st?.deadline?.due || w.due || null;
    const rule = st ? ruleFor(st.jurisdiction, st.received, st.track) : null;
    const left = due && rule ? daysLeft(rule, t, due, coreSettings(settings).closures) : null;
    return {
      issueKey: w.issueKey,
      askId: w.askId,
      n: w.n,
      summary: i?.fields?.summary || '',
      requester: i?.fields?.reporter?.displayName || '',
      status: i?.fields?.status?.name || '',
      due,
      dueLabel: due ? formatDate(due) : 'No due date',
      daysLabel: due ? daysPhrase(left, rule?.deadline?.dayType) : '',
      tone: toneFor(left),
      released: Boolean(prop.released?.[w.issueKey]) || a?.outcome === 'done',
      askText: a?.text || '',
      label: a?.label || a?.text || '',
      partial: a?.partial ? { title: a.partial.title, url: a.partial.url } : null,
      closed: i?.fields?.status?.statusCategory?.key === 'done',
      exists: Boolean(i),
    };
  });
}

const askOf = (w) => ({ n: w.n, label: w.label, text: w.askText });

export async function searchView(issue, settings) {
  const prop = issue.properties?.[SEARCH_KEY] || { waiting: [], label: issue.fields.summary };
  const waiting = await waitingStatus(prop, settings);
  const files = (issue.fields.attachment || []).map((a) => ({ id: a.id, filename: a.filename, size: a.size, mimeType: a.mimeType }));
  const open = waiting.filter((w) => !w.released && !w.closed && w.exists);
  // With files, the reply that releases them; without, the reply that says nothing was found.
  const previews = open.map((w) => ({
    issueKey: w.issueKey,
    text: toText(files.length
      ? releaseNotice({ ask: askOf(w), files: files.map((f) => f.filename), office: settings.office })
      : noRecordsNotice({ ask: askOf(w), partial: w.partial, office: settings.office })),
  }));
  return {
    kind: 'search',
    key: issue.key,
    label: prop.label,
    text: prop.text,
    due: issue.fields.duedate,
    dueLabel: issue.fields.duedate ? formatDate(issue.fields.duedate) : null,
    waiting,
    files,
    previews,
    readingRoom: Boolean(settings.readingRoom?.spaceId),
    page: prop.page || null,
    nothingFound: Boolean(prop.nothingFound),
    releasedAll: waiting.length > 0 && open.length === 0,
  };
}

/** "2020 to 2025" for a page of released records, when the ask names its years (so the next match can check them). */
function coversLabel(text, day) {
  const p = askPeriod(String(text || ''), Number(String(day).slice(0, 4)));
  if (!p || p.from == null || p.openStart) return null;
  return p.to != null && p.to !== p.from ? `${p.from} to ${p.to}` : String(p.from);
}

/** Ends a search: sends each waiting requester their own reply and the files or, with `nothingFound`, tells each that there are none. */
export async function release(taskKey, { publish = false, title, nothingFound = false } = {}, accountId) {
  const { issue, settings, search } = await load(taskKey);
  if (!search) throw new UserError('This is not a search task.');
  const sv = await searchView(issue, settings);
  const targets = sv.waiting.filter((w) => !w.released && !w.closed && w.exists);
  if (!targets.length) throw new UserError('Every waiting request has already been answered.');
  // The screen can be older than the task, so what is attached now decides which of the two replies may go out.
  if (nothingFound && sv.files.length) throw new UserError('Files are attached to this task now. Reload the page and release them, or remove them first.');
  if (!nothingFound && !sv.files.length) throw new UserError('No files are attached to this task. Attach the records first.');
  const totalSize = sv.files.reduce((s, f) => s + (f.size || 0), 0);
  if (totalSize > 20 * 1024 * 1024) throw new UserError('The files are larger than 20 MB. Release them from Jira directly.');
  const files = [];
  for (const f of sv.files) files.push({ filename: f.filename, mimeType: f.mimeType, data: await downloadAttachment(f.id) });

  let page = nothingFound ? null : search.page || null;
  if (publish && !page && !nothingFound) {
    if (!settings.readingRoom?.spaceId) throw new UserError('Set up the reading room in Space settings → One Search first.');
    const pageTitle = (title || search.label || issue.fields.summary).slice(0, 200);
    const pageBody = (linkFiles) => releasePageBody({ summary: search.text || pageTitle, requests: targets, files: files.map((f) => f.filename), released: formatDate(today(settings)), covers: coversLabel(search.text, today(settings)), linkFiles });
    const p = await createPage({ spaceId: settings.readingRoom.spaceId, title: pageTitle, storage: pageBody(true), who: 'user' });
    if (files.length) {
      await attachToPage(p.id, files, 'user').catch(async (e) => {
        console.warn('records-desk: page files', String(e.message || e).slice(0, 200));
        // Without the attachments, the page names the files without links rather than showing broken ones.
        await updatePage({ id: p.id, title: pageTitle, storage: pageBody(false), version: p.version?.number, who: 'user' }).catch((e2) => console.warn('records-desk: page update', String(e2.message || e2).slice(0, 200)));
      });
    }
    page = { id: p.id, title: pageTitle, url: p.webUrl };
    search.page = page;
    await refreshSources({ ...settings, projectKey: issue.fields.project.key }, 'user').catch(() => {});
  }

  const done = [];
  for (const w of targets) {
    const reqIssue = await getIssue(w.issueKey, { fields: ['project', 'summary'] });
    const sd = await serviceDeskFor(reqIssue.fields.project.key);
    const text = toText(nothingFound
      ? noRecordsNotice({ ask: askOf(w), partial: w.partial, office: settings.office })
      : releaseNotice({ ask: askOf(w), files: files.map((f) => f.filename), page, office: settings.office }));
    if (sd && files.length) {
      await attachPublicly({ serviceDeskId: sd.id, issueKey: w.issueKey, files, comment: text, who: 'user' });
    } else {
      await addComment(w.issueKey, textToAdf(text), { internal: false, who: 'user' });
    }
    const st = reqIssue.properties?.[STATE_KEY];
    const a = st?.asks?.find((x) => x.id === w.askId);
    if (a) {
      a.outcome = 'done';
      a.doneNote = nothingFound ? `No records found. We answered on ${formatDate(today(settings))}.` : `Released on ${formatDate(today(settings))}${page ? ' and published' : ''}.`;
      a.why = a.doneNote;
      st.sent = [...(st.sent || []), { at: new Date().toISOString(), by: accountId || null, kind: 'release', items: [a.n], task: taskKey }];
      await saveState(w.issueKey, st);
    }
    search.nothingFound = nothingFound;
    search.released = { ...(search.released || {}), [w.issueKey]: new Date().toISOString() };
    await setIssueProperty(taskKey, SEARCH_KEY, search);
    done.push(w.issueKey);
  }
  // No comment on the task here: a comment just before closing can trigger the site's "reopen on comment" automation.
  // The release is recorded on the task (property, history) and on each request (the reply with the files).
  const moved = await transitionTo(taskKey, { category: 'done' }, 'user').catch(() => null);
  console.log('records-desk: released', JSON.stringify({ taskKey, to: done, nothingFound, files: files.length, page: page?.id || null }));
  const fresh = await getIssue(taskKey, { fields: ISSUE_FIELDS });
  return { ...(await searchView(fresh, settings)), message: `${nothingFound ? 'Told' : 'Released to'} ${done.length} request${done.length === 1 ? '' : 's'}${nothingFound ? ' that no records were found' : ''}${page ? ' and published' : ''}.${moved ? ` Task moved to ${moved}.` : ''}` };
}
