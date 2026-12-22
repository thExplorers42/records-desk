// Request state helpers: the stage a request is at, the fields Jira indexes for JQL, and keeping the stored
// property under Jira's 32 KB limit. Pure functions.

const OPEN = new Set(['published', 'shared', 'search', 'clarify']);

/** Where the request stands, in one word (used by queues: recordsStage = ready). */
export function stageOf(state) {
  if (!state) return 'new';
  if (state.stopped) return 'stopped';
  const open = (state.asks || []).filter((a) => a.outcome !== 'done');
  if (!state.sent?.length) return open.length ? 'ready' : 'answered';
  if (state.deadline?.state === 'paused' || awaitingClarification(state)) return 'waiting';
  if (open.some((a) => a.outcome === 'published' || a.outcome === 'clarify')) return 'ready';
  if (open.some((a) => a.outcome === 'search' || a.outcome === 'shared')) return 'searching';
  return 'answered';
}

/**
 * What the reply waiting to be sent does for the request (stage "ready"), so nothing calls a holding reply an answer:
 *   answer           every open item is answered with published records
 *   partial          some items, or parts of them, are answered; the rest still need a search or the requester
 *   question         it only asks the requester to narrow what they want
 *   acknowledgement  nothing can be answered yet: it says what happens next and by when
 */
export function replyKind(state) {
  const open = (state?.asks || []).filter((a) => a.outcome !== 'done');
  if (!open.length) return null;
  const answered = open.filter((a) => a.outcome === 'published').length;
  if (answered === open.length) return 'answer';
  const parts = open.filter((a) => (a.outcome === 'search' || a.outcome === 'shared') && a.partial).length;
  if (answered || parts) return 'partial';
  if (open.every((a) => a.outcome === 'clarify')) return 'question';
  return 'acknowledgement';
}

export function awaitingClarification(state) {
  const ev = state?.events || [];
  const lastAsk = [...ev].reverse().find((e) => e.type === 'clarification_requested');
  if (!lastAsk) return false;
  const lastReply = [...ev].reverse().find((e) => e.type === 'clarification_received');
  return !lastReply || lastReply.date < lastAsk.date || (lastReply.date === lastAsk.date && ev.indexOf(lastReply) < ev.indexOf(lastAsk));
}

/** Values Jira indexes for JQL (manifest jira:entityProperty). */
export function indexState(state) {
  const outcomes = [...new Set((state.asks || []).filter((a) => OPEN.has(a.outcome)).map((a) => a.outcome))];
  return {
    stage: stageOf(state),
    outcomes: outcomes.length ? outcomes : ['none'],
    due: state.deadline?.due || null,
    items: (state.asks || []).length,
    shares: state.links?.length ? state.links : ['none'],
  };
}

const LIMIT = 30000;

function size(o) {
  return Buffer.byteLength(JSON.stringify(o), 'utf8');
}

/** Trim detail (least useful first) until the state fits in an issue property. */
export function fitState(state, limit = LIMIT) {
  if (size(state) <= limit) return state;
  const s = JSON.parse(JSON.stringify(state));
  const steps = [
    () => { for (const a of s.asks) delete a.related; },
    () => { for (const a of s.asks) for (const k of ['source', 'partial', 'helpful', 'shared']) if (a[k]?.reasons) a[k].reasons = a[k].reasons.slice(0, 1); },
    () => { for (const a of s.asks) if (a.quote && a.quote.length > 300) a.quote = `${a.quote.slice(0, 297)}…`; },
    () => { for (const a of s.asks) if (a.text && a.text.length > 400) a.text = `${a.text.slice(0, 397)}…`; },
    () => { if (s.replyEdited && s.replyEdited.length > 6000) s.replyEdited = s.replyEdited.slice(0, 6000); },
    () => { s.replies = (s.replies || []).slice(-2).map((r) => ({ ...r, text: String(r.text || '').slice(0, 500) })); },
    () => { s.sent = (s.sent || []).slice(-5); },
    () => { for (const a of s.asks) for (const k of ['source', 'partial', 'helpful', 'shared', 'candidate']) if (a[k]) delete a[k].reasons; },
    () => { for (const a of s.asks) { if (a.quote?.length > 160) a.quote = `${a.quote.slice(0, 157)}…`; if (a.text?.length > 200) a.text = `${a.text.slice(0, 197)}…`; } },
    () => { for (const a of s.asks) if (a.why?.length > 120) a.why = `${a.why.slice(0, 117)}…`; },
  ];
  for (const step of steps) {
    step();
    if (size(s) <= limit) return s;
  }
  // Still too big: keep the first items and say so (the panel tells the clerk the letter has more).
  const total = s.asks.length;
  while (size(s) > limit && s.asks.length > 1) s.asks.pop();
  s.truncated = { kept: s.asks.length, total };
  return s;
}

/**
 * Asks that need the same records as one ask, across open requests: the ask itself, the asks it shares with, and
 * every ask that points at any of them. `openStates` is [{ issueKey, state }].
 */
export function sameRecordsGroup(issueKey, askId, openStates) {
  const id = (k, a) => `${k}#${a}`;
  const edges = new Map();
  const add = (a, b) => {
    if (!edges.has(a)) edges.set(a, new Set());
    if (!edges.has(b)) edges.set(b, new Set());
    edges.get(a).add(b);
    edges.get(b).add(a);
  };
  const info = new Map();
  for (const { issueKey: k, state } of openStates) {
    for (const a of state?.asks || []) {
      if (a.outcome === 'done') continue;
      info.set(id(k, a.id), { issueKey: k, askId: a.id, n: a.n, text: a.text, label: a.label, quote: a.quote, due: state.deadline?.due || null, outcome: a.outcome, searchTask: a.searchTask || null, received: state.received });
      if (a.shared?.issueKey && a.shared?.askId && a.outcome === 'shared') add(id(k, a.id), id(a.shared.issueKey, a.shared.askId));
    }
  }
  const start = id(issueKey, askId);
  const seen = new Set([start]);
  const queue = [start];
  while (queue.length) {
    const cur = queue.shift();
    for (const nxt of edges.get(cur) || []) if (!seen.has(nxt)) { seen.add(nxt); queue.push(nxt); }
  }
  return [...seen].map((k) => info.get(k)).filter(Boolean).sort((a, b) => String(a.due || '9999').localeCompare(String(b.due || '9999')) || a.issueKey.localeCompare(b.issueKey, undefined, { numeric: true }));
}

/**
 * Which item of a request a search should start for: the one named, or the only one that still needs a search. An item
 * other requests also ask for wins, because one search then answers them all. Returns { ask, group } or { message }.
 */
export function searchChoice(issueKey, state, openStates, n) {
  const all = state?.asks || [];
  const named = n ? all.find((a) => a.n === Number(n)) : null;
  if (n && !named) return { message: `${issueKey} has no item ${n}. It has ${all.length}.` };
  if (named && !['search', 'shared'].includes(named.outcome)) return { message: `Item ${named.n} of ${issueKey} does not need a search.` };
  const open = (named ? [named] : all.filter((a) => a.outcome === 'search' || a.outcome === 'shared'))
    .map((ask) => ({ ask, group: sameRecordsGroup(issueKey, ask.id, openStates) }));
  const todo = open.filter((o) => !o.group.some((g) => g.searchTask));
  if (!open.length) return { message: `No item of ${issueKey} needs a search.` };
  if (!todo.length) return { message: `The search has already started: ${[...new Set(open.map((o) => o.group.find((g) => g.searchTask).searchTask))].join(', ')}.` };
  const shared = todo.filter((o) => o.group.length > 1);
  if (shared.length === 1) return shared[0];
  if (todo.length === 1) return todo[0];
  return { message: `Which item of ${issueKey}? ${todo.map((o) => `${o.ask.n}. ${o.ask.label || o.ask.text}`).join('; ')}` };
}

/** Earliest legal due date among the requests waiting on one search. */
export function earliestDue(group) {
  return group.map((g) => g.due).filter(Boolean).sort()[0] || null;
}
