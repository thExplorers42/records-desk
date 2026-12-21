// Rovo actions, also exposed as MCP tools. Read-only except prepare-request. They read Jira as the person asking
// (asUser), so nobody sees a request they could not open in Jira.

import { route } from '@forge/api';
import { jira } from './api.js';
import { matchPublished, matchAsks, indexAsk } from '../core/match.js';
import { formatDate, daysLeft } from '../core/deadlines.js';
import { ruleFor, getJurisdiction } from '../core/jurisdictions.js';
import { stageOf, replyKind } from '../core/state.js';
import { stageLabel, summaryLine, daysPhrase, dueWorkSummary, extensionOpen } from '../core/view.js';
import { outcomeLabelOf } from '../core/outcomes.js';
import { searchIssues, STATE_KEY, SEARCH_LABEL } from './jira.js';
import { getSettings, enabledProjects, coreSettings, localDate } from './settings.js';
import { getSources } from './sources.js';
import { requestPrepare } from './work.js';

const KEY_RE = /^[A-Z][A-Z0-9_]+-\d+$/;

function cleanKey(k) {
  const key = String(k || '').trim().toUpperCase();
  return KEY_RE.test(key) ? key : null;
}

function contextIssueKey(payload) {
  return payload?.context?.jira?.issueKey || payload?.context?.jira?.issue?.key || null;
}

async function projectsFor(projectKey) {
  const all = await enabledProjects();
  if (!projectKey) return all;
  const k = String(projectKey).trim().toUpperCase();
  return all.filter((p) => p.key === k);
}

async function openStates(projects, limit = 200) {
  if (!projects.length) return [];
  const keys = projects.map((p) => `"${p.key}"`).join(',');
  const issues = await searchIssues(`project in (${keys}) AND statusCategory != Done ORDER BY duedate ASC`, {
    fields: ['summary', 'duedate', 'project', 'labels', 'issuetype', 'status'],
    properties: [STATE_KEY],
    limit,
    who: 'user',
  });
  return issues.filter((i) => i.properties?.[STATE_KEY]?.asks && !(i.fields?.labels || []).includes(SEARCH_LABEL));
}

async function issueAsUser(key) {
  return jira('user', route`/rest/api/3/issue/${key}?fields=summary,project,status,duedate&properties=${STATE_KEY}`, { what: `Read ${key}`, allow: [404, 403] });
}

function fail(message) {
  return { ok: false, message };
}

export async function getDueWork(payload) {
  const days = Math.max(0, Math.min(60, Number(payload?.days) || 5));
  const projects = await projectsFor(payload?.projectKey);
  if (!projects.length) return fail('Records Desk is not turned on for any project you named. An admin turns it on in Space settings → Records Desk.');
  const issues = await openStates(projects);
  const rows = [];
  const answered = [];
  for (const i of issues) {
    const st = i.properties[STATE_KEY];
    const settings = await getSettings(i.fields.project.id);
    const today = localDate(null, settings.timezone);
    const rule = ruleFor(st.jurisdiction, st.received, st.track);
    const due = st.deadline?.due || null;
    const left = due ? daysLeft(rule, today, due, coreSettings(settings).closures) : null;
    const stage = stageOf(st);
    // Every item has its answer: no clock to meet, only a request to resolve (as on the Today page).
    if (stage === 'answered') {
      answered.push({ key: i.key, summary: i.fields.summary });
      continue;
    }
    if (due && left > days) continue;
    const kind = stage === 'ready' ? replyKind(st) : null;
    const searching = st.asks.some((a) => a.outcome === 'search' || a.outcome === 'shared');
    const actToday = left === 0 && searching && (stage === 'ready' || stage === 'searching');
    rows.push({
      key: i.key,
      summary: i.fields.summary,
      due,
      dueLabel: due ? formatDate(due) : 'paused (waiting for the requester)',
      daysLeft: left,
      when: due ? daysPhrase(left, rule.deadline?.dayType) : 'clock paused',
      next: stageLabel(st, stage),
      items: summaryLine(st.asks),
      // True only when the reply waiting to be sent answers every item; a partial answer or an acknowledgement is not.
      answersEveryItem: kind === 'answer',
      ...(actToday ? { dueToday: extensionOpen(rule, st.deadline) ? 'Records are still to be found: answer today or send the extension notice today.' : 'Records are still to be found: answer today.' } : {}),
      kind,
      actToday,
    });
  }
  rows.sort((a, b) => (a.daysLeft ?? 999) - (b.daysLeft ?? 999));
  return {
    ok: true,
    summary: dueWorkSummary(rows, days, answered.length),
    requests: rows.map(({ kind, actToday, ...r }) => r),
    answered,
  };
}

export async function findPublished(payload) {
  const question = String(payload?.question || '').trim();
  if (question.length < 3) return fail('Say which records you are looking for.');
  const projects = await enabledProjects();
  if (!projects.length) return fail('Records Desk is not turned on for any project.');
  const seen = new Set();
  const results = [];
  for (const p of projects) {
    const settings = await getSettings(p.id);
    const key = settings.readingRoom?.spaceId || p.key;
    if (seen.has(key)) continue;
    seen.add(key);
    const sources = await getSources({ ...settings, projectKey: p.key });
    for (const m of matchPublished(question, sources, { todayYear: Number(localDate(null, settings.timezone).slice(0, 4)), limit: 5 })) {
      results.push({
        title: m.source.title,
        url: m.source.url,
        match: m.verdict === 'published' ? 'answers it' : m.verdict === 'partly' ? 'answers part of it' : 'related',
        why: m.reasons.map((r) => r.text),
        score: m.score,
      });
    }
  }
  results.sort((a, b) => b.score - a.score);
  const best = results.filter((r) => r.match !== 'related');
  return {
    ok: true,
    summary: best.length ? `${best.length} published source${best.length === 1 ? '' : 's'} may answer this.` : 'Nothing published answers this directly.',
    results: results.slice(0, 5),
  };
}

export async function findSimilar(payload) {
  const issueKey = cleanKey(payload?.issueKey) || cleanKey(contextIssueKey(payload));
  const text = String(payload?.text || '').trim();
  if (!issueKey && text.length < 3) return fail('Give a request key or describe the records.');
  const projects = await enabledProjects();
  const issues = await openStates(projects, 300);
  const all = [];
  for (const i of issues) for (const a of i.properties[STATE_KEY].asks) if (a.outcome !== 'done') all.push(indexAsk({ issueKey: i.key, n: a.n, id: a.id, text: a.text, quote: a.quote }));
  const queries = [];
  if (issueKey) {
    const me = issues.find((i) => i.key === issueKey) || (await issueAsUser(issueKey));
    const st = me?.properties?.[STATE_KEY];
    if (!st?.asks) return fail(`${issueKey} has not been prepared by Records Desk, or you cannot see it.`);
    for (const a of st.asks) queries.push({ label: `${issueKey} item ${a.n}: ${a.label || a.text}`, text: a.text, quote: a.quote });
  } else {
    queries.push({ label: text, text });
  }
  const out = [];
  for (const q of queries) {
    const matches = matchAsks({ text: q.text, quote: q.quote }, all.filter((a) => a.issueKey !== issueKey), { limit: 5 });
    out.push({
      ask: q.label,
      matches: matches.map((m) => ({ issueKey: m.issueKey, item: m.n, match: m.verdict === 'same' ? 'same records' : 'related', why: m.reasons.map((r) => r.text) })),
    });
  }
  const same = out.reduce((s, q) => s + q.matches.filter((m) => m.match === 'same records').length, 0);
  return { ok: true, summary: same ? `${same} open request item${same === 1 ? ' asks' : 's ask'} for the same records.` : 'No open request asks for the same records.', results: out };
}

export async function explainDeadline(payload) {
  const issueKey = cleanKey(payload?.issueKey) || cleanKey(contextIssueKey(payload));
  if (!issueKey) return fail('Which request? Give its key, for example PRR-12.');
  const issue = await issueAsUser(issueKey);
  const st = issue?.properties?.[STATE_KEY];
  if (!issue || issue.__status || !st?.deadline) return fail(`${issueKey} has not been prepared by Records Desk, or you cannot see it.`);
  const j = getJurisdiction(st.jurisdiction);
  return {
    ok: true,
    request: issueKey,
    law: `${j.shortName} (${j.citation})`,
    due: st.deadline.due ? formatDate(st.deadline.due) : null,
    clock: st.deadline.state,
    steps: st.deadline.steps.map((s) => (s.citation ? `${s.text} [${s.citation}]` : s.text)),
    note: j.verify ? 'The rule is configured from the statute; the office should confirm it applies to them.' : undefined,
  };
}

export async function requestBrief(payload) {
  const issueKey = cleanKey(payload?.issueKey) || cleanKey(contextIssueKey(payload));
  if (!issueKey) return fail('Which request? Give its key, for example PRR-12.');
  const issue = await issueAsUser(issueKey);
  const st = issue?.properties?.[STATE_KEY];
  if (!issue || issue.__status || !st?.asks) return fail(`${issueKey} has not been prepared by Records Desk, or you cannot see it.`);
  return {
    ok: true,
    request: issueKey,
    summary: issue.fields.summary,
    received: formatDate(st.received),
    due: st.deadline?.due ? formatDate(st.deadline.due) : 'clock paused',
    next: stageLabel(st),
    items: st.asks.map((a) => ({
      n: a.n,
      ask: a.label || a.text,
      outcome: outcomeLabelOf(a),
      why: a.why,
      published: a.source ? `${a.source.title} ${a.source.url || ''}`.trim() : undefined,
      partlyPublished: a.partial && a.outcome !== 'published' ? `${a.partial.title} ${a.partial.url || ''}`.trim() : undefined,
      sameAs: a.shared ? `${a.shared.issueKey} item ${a.shared.n}` : undefined,
      question: a.outcome === 'clarify' ? a.question : undefined,
      searchTask: a.searchTask || undefined,
    })),
    linked: st.links,
    replySent: (st.sent || []).some((s) => s.kind === 'reply'),
  };
}

export async function prepareAgain(payload) {
  const issueKey = cleanKey(payload?.issueKey) || cleanKey(contextIssueKey(payload));
  if (!issueKey) return fail('Which request? Give its key, for example PRR-12.');
  const issue = await issueAsUser(issueKey);
  if (!issue || issue.__status) return fail(`You cannot see ${issueKey}, or it does not exist.`);
  const settings = await getSettings(issue.fields.project.id);
  if (!settings.enabled) return fail(`Records Desk is not turned on for project ${issue.fields.project.key}.`);
  await requestPrepare(issueKey, issue.fields.project.id, { force: true });
  return { ok: true, message: `${issueKey} will be prepared again in about a minute. Nothing is sent to the requester.` };
}
