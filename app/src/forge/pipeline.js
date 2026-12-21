// Arrival: prepare a request (due date, items, matches, outcomes, draft reply, internal note, links).
// Automatic work is idempotent and reversible; nothing here is sent to a requester.

import { Queue } from '@forge/events';
import { prepareRequest, requestHash, STATE_VERSION } from '../core/prepare.js';
import { computeDeadline } from '../core/deadlines.js';
import { ruleFor } from '../core/jurisdictions.js';
import { adfToText, blocksToAdf } from '../core/adf.js';
import { formatDate } from '../core/deadlines.js';
import { indexState, fitState } from '../core/state.js';
import {
  getIssue, setIssueProperty, setDueDate, addComment, searchIssues, sharedLinkType, linkedKeys, linkIssues, getComment,
  STATE_KEY, SEARCH_KEY, SEARCH_LABEL,
} from './jira.js';
import { getSettings, enabledProjects, coreSettings, localDate } from './settings.js';
import { getSources } from './sources.js';
import { modelSplit } from './llm.js';

export const QUEUE_KEY = 'records-desk-prepare';
const queue = new Queue({ key: QUEUE_KEY });

/** Queue work. Jobs for one project run one at a time so each request sees the ones prepared before it. */
export async function enqueue(body, { projectId, delayInSeconds } = {}) {
  const ev = { body };
  if (projectId) ev.concurrency = { key: `project-${projectId}`, limit: 1 };
  if (delayInSeconds) ev.delayInSeconds = delayInSeconds;
  return queue.push(ev);
}

export function isSearchTask(issue) {
  return Boolean(issue?.properties?.[SEARCH_KEY]) || (issue?.fields?.labels || []).includes(SEARCH_LABEL);
}

/** Asks of other open requests in the enabled projects. */
export async function openRequests(projects, { limit = 300 } = {}) {
  if (!projects.length) return [];
  const keys = projects.map((p) => `"${String(p.key).replace(/"/g, '')}"`).join(',');
  const issues = await searchIssues(`project in (${keys}) AND statusCategory != Done ORDER BY created DESC`, {
    fields: ['summary', 'duedate', 'created', 'labels', 'issuetype', 'status', 'project'],
    properties: [STATE_KEY],
    limit,
  });
  return issues
    .filter((i) => !i.fields?.issuetype?.subtask && !(i.fields?.labels || []).includes(SEARCH_LABEL))
    .map((i) => ({ issueKey: i.key, summary: i.fields?.summary, created: i.fields?.created, duedate: i.fields?.duedate, project: i.fields?.project, state: i.properties?.[STATE_KEY] || null }));
}

export function asksOf(requests, { excludeKey } = {}) {
  const out = [];
  for (const r of requests) {
    if (r.issueKey === excludeKey || !r.state?.asks?.length || r.state.stopped) continue;
    for (const a of r.state.asks) {
      if (a.outcome === 'done') continue;
      out.push({ issueKey: r.issueKey, n: a.n, id: a.id, text: a.text, outcome: a.outcome, searchTask: a.searchTask || null });
    }
  }
  return out;
}

/** Save state with its JQL index, trimmed to fit. */
export async function saveState(issueKey, state) {
  const s = { ...state, index: indexState(state) };
  await setIssueProperty(issueKey, STATE_KEY, fitState(s));
  return s;
}

/** Bring Jira's Due date field in line with the legal due date, unless a clerk set it by hand. */
export async function syncDueDate(issue, state, previous) {
  const effects = { ...(state.effects || previous?.effects || {}) };
  const due = state.deadline?.due;
  const field = issue.fields?.duedate || null;
  if (!due || due === field) {
    if (due) effects.dueWritten = due;
    delete effects.dueError;
    return effects;
  }
  const lastWritten = previous?.effects?.dueWritten;
  if (field && lastWritten && field !== lastWritten) return effects; // changed by hand: leave it, the panel shows both
  const r = await setDueDate(issue.key, due);
  if (r.ok) {
    effects.dueWritten = due;
    delete effects.dueError;
  } else {
    effects.dueError = 'The Due date field could not be set. Add Due date to the request screens.';
    console.warn('records-desk: due date', issue.key, r.error);
  }
  return effects;
}

/**
 * Prepare one request.
 * @param opts.force   re-prepare even if nothing changed
 * @param opts.inline  called from the panel (shorter model timeout)
 * @param opts.received a received date the clerk or the sample loader set
 */
export async function prepareIssue(issueKey, { force = false, inline = false, received: receivedOverride, receivedSource } = {}) {
  const issue = await getIssue(issueKey);
  const f = issue.fields;
  const settings = await getSettings(f.project.id);
  if (!settings.enabled) return { skipped: 'project not enabled' };
  if (f.issuetype?.subtask || isSearchTask(issue)) return { skipped: 'search task' };

  let previous = issue.properties?.[STATE_KEY] || null;
  if (previous && previous.version !== STATE_VERSION) previous = { received: previous.received, receivedSource: previous.receivedSource, events: previous.events || [], effects: previous.effects || {} };
  if (previous?.stopped && !force) return { skipped: 'stopped' };

  const text = adfToText(f.description).trim();
  let received = localDate(f.created, settings.timezone);
  let source = 'created';
  if (receivedOverride) {
    received = receivedOverride;
    source = receivedSource || 'clerk';
  } else if (previous?.received && previous.receivedSource && previous.receivedSource !== 'created') {
    received = previous.received;
    source = previous.receivedSource;
  }
  const request = { key: issue.key, summary: f.summary, description: text, received };
  const hash = requestHash(request);
  if (!force && previous?.preparedAt && previous.hash === hash && previous.received === received) return { skipped: 'unchanged', state: previous };

  const projects = await enabledProjects();
  const [sources, requests] = await Promise.all([
    getSources({ ...settings, projectKey: f.project.key }),
    openRequests(projects),
  ]);
  let split = null;
  if (settings.ai !== false && (text || f.summary)) {
    try {
      split = await modelSplit({ hash, summary: f.summary, text: text || f.summary, timeoutMs: inline ? 12000 : 45000 });
    } catch (e) {
      console.warn('records-desk: model split failed, using rules', String(e.message || e).slice(0, 300));
    }
  }
  const today = localDate(null, settings.timezone);
  const prev = previous ? { ...previous, received, receivedSource: source } : (source !== 'created' ? { received, receivedSource: source, events: [] } : null);
  const { state, noteBlocks } = prepareRequest({
    request,
    settings: coreSettings(settings),
    modelSplit: split,
    sources,
    openAsks: asksOf(requests, { excludeKey: issue.key }),
    previous: prev,
    today,
  });
  state.receivedSource = source;
  state.replies = previous?.replies || [];
  state.effects = await syncDueDate(issue, state, previous);

  if (state.links.length) {
    try {
      const type = await sharedLinkType();
      const have = linkedKeys(issue);
      for (const k of state.links) if (!have.has(k)) await linkIssues(issue.key, k, type).catch((e) => console.warn('records-desk: link', String(e.message || e).slice(0, 200)));
    } catch (e) {
      console.warn('records-desk: links', String(e.message || e).slice(0, 200));
    }
  }
  if (!previous?.effects?.noted) {
    try {
      await addComment(issue.key, blocksToAdf(noteBlocks), { internal: true });
      state.effects.noted = new Date().toISOString();
    } catch (e) {
      console.warn('records-desk: note', String(e.message || e).slice(0, 300));
    }
  }
  const saved = await saveState(issue.key, state);
  console.log('records-desk: prepared', JSON.stringify({ key: issue.key, items: state.asks.length, method: state.method, due: state.deadline.due, counts: state.counts, links: state.links }));
  return { prepared: true, state: saved };
}

/** Recompute the deadline after an event (clarification, extension, received date) without re-splitting. */
export async function applyDeadline(issue, state, settings) {
  const rule = ruleFor(state.jurisdiction, state.received, state.track);
  const deadline = computeDeadline(rule, state.received, state.events || [], { closures: coreSettings(settings).closures, targetDays: settings.targetDays || 10 });
  const before = state.deadline?.due || null;
  state.deadline = {
    due: deadline.due,
    originalDue: deadline.originalDue,
    state: deadline.state,
    steps: deadline.steps,
    acknowledgmentDue: deadline.acknowledgmentDue,
    extended: deadline.extended,
    closeBy: deadline.closeBy,
    target: Boolean(deadline.target),
  };
  state.effects = await syncDueDate(issue, state, state);
  return { before, after: state.deadline.due };
}

/** A public comment on a request: if it is the requester answering a clarification, record it. */
export async function handleComment(issueKey, commentId) {
  const issue = await getIssue(issueKey, { fields: ['reporter', 'project', 'duedate', 'labels', 'issuetype', 'summary'] });
  const state = issue.properties?.[STATE_KEY];
  if (!state?.asks || state.stopped) return { skipped: 'no state' };
  const settings = await getSettings(issue.fields.project.id);
  if (!settings.enabled) return { skipped: 'project not enabled' };
  const c = await getComment(issueKey, commentId);
  if (!c || c.__status) return { skipped: 'comment not found' };
  const internal = (c.properties || []).find((p) => p.key === 'sd.public.comment')?.value?.internal;
  if (internal) return { skipped: 'internal' };
  const fromRequester = c.author?.accountId && (c.author.accountId === issue.fields.reporter?.accountId || c.author.accountType === 'customer');
  if (!fromRequester) return { skipped: 'not from requester' };
  if ((state.replies || []).some((r) => r.commentId === String(commentId))) return { skipped: 'already recorded' };

  const date = localDate(c.created, settings.timezone);
  state.replies = [...(state.replies || []), { commentId: String(commentId), at: c.created, text: adfToText(c.body).slice(0, 1500) }];
  const waiting = (() => {
    const ev = state.events || [];
    const lastAsk = [...ev].reverse().find((e) => e.type === 'clarification_requested');
    const lastReply = [...ev].reverse().find((e) => e.type === 'clarification_received');
    return lastAsk && (!lastReply || lastReply.date <= lastAsk.date && ev.indexOf(lastReply) < ev.indexOf(lastAsk));
  })();
  let note = `The requester replied on ${formatDate(date)}.`;
  if (waiting) {
    state.events = [...(state.events || []), { type: 'clarification_received', date }];
    const { before, after } = await applyDeadline(issue, state, settings);
    if (after && after !== before) note += ` Due date is now ${formatDate(after)}.`;
    note += ' Review their answer in the Records Desk panel and update the items it clarifies.';
  }
  await saveState(issueKey, state);
  await addComment(issueKey, blocksToAdf([{ type: 'p', text: note }]), { internal: true }).catch(() => {});
  return { recorded: true, waiting };
}
