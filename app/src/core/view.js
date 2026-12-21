// What the clerk sees: view models for the issue panel and the Today page, built from the stored state.
// Pure, so the wording is tested and the UI stays thin.

import { formatDate, daysLeft } from './deadlines.js';
import { getJurisdiction, ruleFor } from './jurisdictions.js';
import { outcomeLabelOf, isPartlyPublished, summaryLine } from './outcomes.js';
import { replyFor } from './prepare.js';
import { toText } from './letters.js';
import { stageOf, awaitingClarification, replyKind } from './state.js';

export { summaryLine };

const DAY_WORD = { business: 'business day', working: 'working day', calendar: 'day' };

export function daysPhrase(n, dayType = 'business') {
  const w = DAY_WORD[dayType] || 'business day';
  if (n === null || n === undefined) return '';
  if (n === 0) return 'Due today';
  if (n < 0) return `${-n} ${w}${n === -1 ? '' : 's'} overdue`;
  return `${n} ${w}${n === 1 ? '' : 's'} left`;
}

export function toneFor(n) {
  if (n === null || n === undefined) return 'default';
  if (n <= 0) return 'removed';
  if (n <= 2) return 'moved';
  return 'default';
}

const OUTCOME_TONE = { published: 'success', shared: 'new', search: 'inprogress', clarify: 'moved', done: 'default' };

export const STAGE_LABEL = {
  new: 'Not prepared',
  ready: 'Reply ready',
  waiting: 'Waiting for requester',
  searching: 'Searching',
  answered: 'Answered',
  stopped: 'Stopped',
};

// A reply is only called an answer when it answers every item (Illinois: comply or deny within 5 business days).
export const REPLY_LABEL = {
  answer: 'Answer ready',
  partial: 'Partial answer ready',
  question: 'Question ready',
  acknowledgement: 'Acknowledgement ready',
};

/** The stage in words; a request with a reply to send says what kind of reply it is. */
export function stageLabel(state, stage = stageOf(state)) {
  if (stage === 'ready') return REPLY_LABEL[replyKind(state)] || STAGE_LABEL.ready;
  return STAGE_LABEL[stage] || stage;
}

/**
 * Whether the rule still allows an extension for this request: once, and where the rule says the notice must go out
 * within the original period (Illinois, 5 ILCS 140/3(e)-(f)), not after the due date has passed. The deadline engine
 * refuses a late one anyway; this keeps the button from being offered. `left`: business days left, if known.
 */
export function extensionOpen(rule, deadline, left = null) {
  if (!rule?.extension || !deadline || deadline.extended || deadline.state !== 'running') return false;
  if (rule.extension.noticeBy === 'original_due' && left !== null && left < 0) return false;
  return true;
}

function nextStep(stage, state, counts, left = null, rule = null) {
  if (stage === 'stopped') return 'Records Desk is not preparing this request. Turn it back on to see the items and a draft reply.';
  if (stage === 'ready') {
    const ev = state.events || [];
    if (counts.clarify && ev[ev.length - 1]?.type === 'clarification_received') {
      return `The requester answered. ${counts.clarify === 1 ? 'One item still needs' : `${counts.clarify} items still need`} clarification: read their reply, then update the item or ask again.`;
    }
    const kind = replyKind(state);
    const pending = (counts.search || 0) + (counts.shared || 0);
    const late = left !== null && left < 0; // once the due date has passed, "by the due date" is no longer a choice
    const searchLine = pending
      ? ` ${pending} item${pending === 1 ? ' still needs' : 's still need'} a search${late ? '' : ' by the due date'}${extensionOpen(rule, state.deadline, left) && !late && left !== null ? ', or an extension notice' : ''}.`
      : '';
    const asks = counts.clarify && kind !== 'question' ? ` It also asks the requester to narrow ${counts.clarify === 1 ? 'one item' : `${counts.clarify} items`}.` : '';
    let what;
    if (kind === 'answer') what = 'The reply answers every item with links to published records. Review it and send it.';
    else if (kind === 'question') what = `The reply asks the requester to narrow their request.${rule?.clarification?.effect === 'none' ? ' The due date does not change while you wait for the answer.' : ''}`;
    else if (kind === 'partial') what = `The reply links what is already published.${searchLine}${asks}`;
    else what = `Nothing in this request is published yet: the reply acknowledges it and says when you will respond.${searchLine}${asks}`;
    if (left !== null && left < 0) return `This request is overdue. ${what}`;
    if (left === 0) return `Due today. ${what}`;
    return what;
  }
  if (stage === 'waiting') return 'Waiting for the requester to answer the clarification question.';
  if (stage === 'searching') {
    const n = (counts.search || 0) + (counts.shared || 0);
    return `Gather the records for ${n} item${n === 1 ? '' : 's'}. Create a search task to share the work with other requests.`;
  }
  if (stage === 'answered') return 'Every item has an answer. You can resolve the request.';
  return '';
}

/** The office's calendar day for an instant (a reply sent at 9:30 pm in Chicago is that day, not the next UTC day). */
export function localDay(iso, timezone) {
  if (!iso) return null;
  try {
    return new Intl.DateTimeFormat('en-CA', { timeZone: timezone || 'UTC', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(iso));
  } catch {
    return String(iso).slice(0, 10);
  }
}

function compactRef(x) {
  if (!x) return null;
  return { title: x.title, url: x.url, kind: x.kind, verdict: x.verdict, checked: x.checked || null, reasons: (x.reasons || []).map((r) => r.text) };
}

/**
 * @param issue    { key, summary, duedate, status, created }
 * @param state    stored records-desk state (may be null)
 * @param settings project settings (office, closures as ISO strings)
 * @param today    ISO date in the office's timezone
 * @param sharedBy [{ forAskId, issueKey, n }] other requests waiting on the same records as one of ours
 */
export function panelView({ issue, state, settings = {}, today, sharedBy = [] }) {
  if (!state) return { kind: 'request', key: issue.key, prepared: false };
  const j = getJurisdiction(state.jurisdiction);
  const rule = ruleFor(state.jurisdiction, state.received, state.track);
  const dayType = rule.deadline?.dayType || 'business';
  const d = state.deadline || {};
  const left = d.due ? daysLeft(rule, today, d.due, settings.closures || []) : null;
  const stage = stageOf(state);
  const counts = {};
  for (const a of state.asks || []) counts[a.outcome] = (counts[a.outcome] || 0) + 1;

  let dueLabel = d.due ? `Due ${formatDate(d.due)}` : '';
  let dueNote = d.due ? daysPhrase(left, dayType) : '';
  if (!d.due && d.state === 'paused') {
    dueLabel = 'Clock paused';
    dueNote = 'Waiting for the requester';
  } else if (!d.due && d.state === 'awaiting_clarification') {
    dueLabel = 'Clock starts again on reply';
    dueNote = `${rule.deadline?.days || ''} ${DAY_WORD[dayType] || 'business day'}s from the requester's answer`.trim();
  }

  const byAsk = new Map();
  for (const s of sharedBy) {
    if (!byAsk.has(s.forAskId)) byAsk.set(s.forAskId, []);
    byAsk.get(s.forAskId).push({ issueKey: s.issueKey, n: s.n });
  }

  let tone = d.due ? toneFor(left) : 'default';
  const answered = stage === 'answered' ? answeredWithin(state, settings, d.due) : null;
  if (answered) {
    dueNote = answered.label;
    tone = answered.tone;
  }

  const request = { key: issue.key, summary: issue.summary, received: state.received };
  const blocks = replyFor(state, request, settings);
  const replyText = state.replyEdited || toText(blocks);
  const lastReply = (state.replies || [])[state.replies?.length - 1] || null;

  return {
    kind: 'request',
    key: issue.key,
    prepared: true,
    stopped: Boolean(state.stopped),
    stage,
    stageLabel: stageLabel(state, stage),
    replyKind: stage === 'ready' ? replyKind(state) : null,
    nextStep: nextStep(stage, state, counts, d.due ? left : null, rule),
    due: {
      date: d.due,
      label: dueLabel,
      note: dueNote,
      tone,
      daysLeft: left,
      state: d.state,
      target: Boolean(d.target),
      extended: Boolean(d.extended),
      originalLabel: d.originalDue && d.originalDue !== d.due ? `Originally ${formatDate(d.originalDue)}` : null,
      acknowledgment: d.acknowledgmentDue ? `Acknowledge by ${formatDate(d.acknowledgmentDue)}` : null,
      closeBy: d.closeBy ? `If there is no reply by ${formatDate(d.closeBy)}, the request can be treated as withdrawn.` : null,
      fieldValue: issue.duedate || null,
      fieldDiffers: Boolean(d.due && issue.duedate && issue.duedate !== d.due),
      fieldError: state.effects?.dueError || null,
    },
    steps: (d.steps || []).map((s) => ({ text: s.text, citation: s.citation || null })),
    law: {
      id: j.id,
      name: j.shortName,
      citation: rule.deadline?.citation || j.citation,
      verify: Boolean(j.verify),
      verifyNote: j.verifyNotes || null,
      track: state.track || null,
      trackLabel: rule.trackLabel || null,
      tracks: (j.tracks || []).map((t) => ({ id: t.id, label: t.label })),
      sourceUrl: j.sourceUrl || null,
      clarification: rule.clarification?.effect || 'none',
      clarificationNote: rule.clarification?.note || null,
      extension: rule.extension ? { days: rule.extension.days || null, dayType: rule.extension.dayType || dayType, citation: rule.extension.citation, notice: rule.extension.notice || null } : null,
    },
    received: { date: state.received, label: formatDate(state.received), source: state.receivedSource || 'created' },
    method: state.method,
    modelNote: state.modelNote || null,
    summaryLine: summaryLine(state.asks || []),
    truncated: state.truncated && typeof state.truncated === 'object' ? `This letter has ${state.truncated.total} items; Records Desk tracks the first ${state.truncated.kept}. Handle the rest in Jira.` : null,
    items: (state.asks || []).map((a) => ({
      id: a.id,
      n: a.n,
      title: a.label || a.text,
      text: a.text,
      quote: a.quote,
      outcome: a.outcome,
      outcomeLabel: outcomeLabelOf(a),
      partlyPublished: isPartlyPublished(a),
      tone: OUTCOME_TONE[a.outcome] || 'default',
      why: a.why,
      edited: Boolean(a.edited),
      source: compactRef(a.source),
      partial: compactRef(a.partial),
      helpful: compactRef(a.helpful),
      shared: a.shared ? { issueKey: a.shared.issueKey, n: a.shared.n, verdict: a.shared.verdict, reasons: (a.shared.reasons || []).map((r) => r.text) } : null,
      // Look-alikes now point at each other: list only the requests not already named as this item's shared one.
      sharedBy: (byAsk.get(a.id) || []).filter((x) => x.issueKey !== a.shared?.issueKey),
      related: (a.related || []).map((r) => (r.kind === 'request' ? { kind: 'request', issueKey: r.issueKey, n: r.n, reasons: (r.reasons || []).map((x) => x.text) } : { kind: 'source', title: r.title, url: r.url, reasons: (r.reasons || []).map((x) => x.text) })),
      question: a.question || null,
      missing: a.missing || null,
      searchTask: a.searchTask || null,
      doneNote: a.doneNote || null,
      clarified: a.clarifiedFrom ? { from: a.clarifiedFrom, label: a.clarifiedOn ? formatDate(a.clarifiedOn) : null } : null,
    })),
    counts,
    links: state.links || [],
    instructions: state.instructions || [],
    reply: {
      text: replyText,
      edited: Boolean(state.replyEdited),
      hasClarification: (state.asks || []).some((a) => a.outcome === 'clarify'),
      sendable: stage === 'ready' || stage === 'searching',
    },
    sent: (state.sent || []).map((s) => ({ at: s.at, label: formatDate(localDay(s.at, settings.timezone)), kind: s.kind, items: s.items || [] })),
    awaitingClarification: awaitingClarification(state),
    lastReply: lastReply ? { at: lastReply.at, label: formatDate(localDay(lastReply.at, settings.timezone)), text: lastReply.text } : null,
    preparedAt: state.preparedAt,
    canExtend: extensionOpen(rule, d, left) && stage !== 'answered',
  };
}

/** One row of the Today page. */
/**
 * Searches that several open requests are waiting on: items linked as the same records, grouped across requests
 * (a group can span more than two). Due by its earliest request. `task` is the search task already created, if any.
 * @param requests [{ issueKey, created, state }]
 */
export function sharedGroups(requests) {
  const nodes = new Map();
  for (const r of requests || []) {
    if (!r.state?.asks || r.state.stopped) continue;
    for (const a of r.state.asks) if (a.outcome === 'shared' || a.outcome === 'search') nodes.set(`${r.issueKey}#${a.id}`, { issueKey: r.issueKey, ask: a, request: r });
  }
  const parent = new Map([...nodes.keys()].map((k) => [k, k]));
  const find = (k) => {
    let x = k;
    while (parent.get(x) !== x) x = parent.get(x);
    return x;
  };
  for (const [id, { ask }] of nodes) {
    const to = ask.shared?.issueKey ? `${ask.shared.issueKey}#${ask.shared.askId}` : null;
    if (to && nodes.has(to) && find(id) !== find(to)) parent.set(find(id), find(to));
  }
  const groups = new Map();
  for (const id of nodes.keys()) {
    const root = find(id);
    if (!groups.has(root)) groups.set(root, []);
    groups.get(root).push(nodes.get(id));
  }
  return [...groups.values()]
    .filter((m) => new Set(m.map((x) => x.issueKey)).size > 1)
    .map((m) => {
      m.sort((a, b) => String(a.request.created || '').localeCompare(String(b.request.created || '')) || a.ask.n - b.ask.n);
      const due = m.map((x) => x.request.state.deadline?.due).filter(Boolean).sort()[0] || null;
      return {
        label: m[0].ask.label || m[0].ask.text,
        due,
        dueLabel: due ? formatDate(due) : '',
        waiting: [...new Set(m.map((x) => x.issueKey))],
        items: m.map((x) => ({ issueKey: x.issueKey, n: x.ask.n })),
        task: m.map((x) => x.ask.searchTask).find(Boolean) || null,
      };
    })
    .sort((a, b) => String(a.due || '9999').localeCompare(String(b.due || '9999')));
}

/** Once every item has its answer the clock is history: whether the office answered within it. */
function answeredWithin(state, settings, due) {
  const last = [...(state.sent || [])].reverse().find((x) => x.kind !== 'extension');
  const day = last ? localDay(last.at, settings.timezone) : null;
  if (!day || !due) return null;
  return day <= due ? { label: 'Answered on time', tone: 'success' } : { label: 'Answered late', tone: 'moved' };
}

export function todayRow({ issue, state, settings = {}, today }) {
  const rule = ruleFor(state.jurisdiction, state.received, state.track);
  const due = state.deadline?.due || null;
  const left = due ? daysLeft(rule, today, due, settings.closures || []) : null;
  const stage = stageOf(state);
  const answered = stage === 'answered' ? answeredWithin(state, settings, due) : null;
  const kind = stage === 'ready' ? replyKind(state) : null;
  // Due today with records still to find: answer today, or send the extension notice today (it must go before the
  // original due date passes, 5 ILCS 140/3(e)-(f)).
  const searching = (state.asks || []).some((a) => a.outcome === 'search' || a.outcome === 'shared');
  const actToday = left === 0 && searching && (stage === 'ready' || stage === 'searching');
  return {
    key: issue.key,
    summary: issue.summary,
    due,
    dueLabel: due ? formatDate(due) : (state.deadline?.state === 'paused' ? 'Paused' : 'On reply'),
    daysLeft: left,
    daysLabel: answered?.label || (due ? daysPhrase(left, rule.deadline?.dayType) : 'Waiting for requester'),
    tone: answered?.tone || (due ? toneFor(left) : 'default'),
    stage,
    stageLabel: stageLabel(state, stage),
    replyKind: kind,
    actToday,
    canExtend: actToday && extensionOpen(rule, state.deadline, left),
    items: summaryLine(state.asks || []),
    links: state.links || [],
    received: state.received,
  };
}

/**
 * The answer to "what is due?" for Rovo and MCP, in the order a records officer acts: what is late, what must go
 * today, what can be answered in full, and what only gets a partial answer or an acknowledgement for now.
 * @param rows [{ kind, daysLeft, actToday }] requests due within `days`; `answered` requests are only counted
 */
export function dueWorkSummary(rows, days, answered = 0) {
  const n = rows.length;
  const plural = (k, one, many) => `${k} ${k === 1 ? one : many}`;
  const out = [`${plural(n, 'request is', 'requests are')} due within ${days} business days.`];
  const overdue = rows.filter((r) => r.daysLeft !== null && r.daysLeft !== undefined && r.daysLeft < 0).length;
  const today = rows.filter((r) => r.actToday).length;
  const full = rows.filter((r) => r.kind === 'answer').length;
  // Overdue requests are already named as overdue; "by the due date" is said only of the ones not yet late.
  const holding = rows.filter((r) => (r.kind === 'partial' || r.kind === 'acknowledgement') && !(r.daysLeft < 0)).length;
  const questions = rows.filter((r) => r.kind === 'question').length;
  if (overdue) out.push(`${plural(overdue, 'is', 'are')} overdue.`);
  if (today) out.push(`${plural(today, 'is', 'are')} due today with records still to find: answer ${today === 1 ? 'it' : 'them'} or send the extension notice today.`);
  if (n) out.push(full ? `${plural(full, 'can', 'can')} be answered in full now with published records.` : 'None can be answered in full yet.');
  if (holding) out.push(`${plural(holding, 'has', 'have')} only a partial answer or an acknowledgement ready: ${holding === 1 ? 'its' : 'their'} searches still have to be done by the due date.`);
  if (questions) out.push(`${plural(questions, 'has', 'have')} a question for the requester ready.`);
  if (answered) out.push(`${plural(answered, 'answered request is', 'answered requests are')} not counted: every item has its answer, so ${answered === 1 ? 'it' : 'they'} can be resolved in Jira.`);
  return out.join(' ');
}
