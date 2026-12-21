// Prepare one request: deadline, asks, matches, outcomes, reply draft and internal note.
// Pure: every input is passed in (the Forge layer fetches them), so the whole step is unit-tested.

import { computeDeadline } from './deadlines.js';
import { ruleFor, getJurisdiction } from './jurisdictions.js';
import { splitRequest, quoteAppears } from './split.js';
import { matchPublished, matchAsks, indexAsk, applyChecks } from './match.js';
import { decideOutcome, clarificationQuestion } from './outcomes.js';
import { draftReply, preparedNote } from './letters.js';

export const STATE_VERSION = 1;
export const PROPERTY_KEY = 'records-desk';

/** FNV-1a, hex. Stable ids and change detection; not for security. */
export function hashText(s) {
  let h = 0x811c9dc5;
  const str = String(s || '');
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

export function requestHash(request) {
  return hashText(`${request.summary || ''}\n${request.description || ''}`);
}

export function askId(n, quote) {
  return `a${n}-${hashText(quote).slice(0, 6)}`;
}

/** Asks from a model's split, keeping only those whose quote really appears in the request. */
export function verifiedModelAsks(text, modelSplit) {
  if (!modelSplit?.asks?.length) return [];
  const out = [];
  for (const a of modelSplit.asks) {
    if (!a.quote || !quoteAppears(text, a.quote)) continue;
    out.push({
      n: out.length + 1,
      text: String(a.ask || a.quote).trim(),
      quote: String(a.quote).trim(),
      label: a.label ? String(a.label).trim().slice(0, 80) : null,
      scope: a.scope === 'broad' || a.scope === 'specific' ? a.scope : undefined,
      missing: Array.isArray(a.missing) ? a.missing.slice(0, 3).map(String) : undefined,
      question: a.question ? String(a.question).trim() : undefined,
    });
  }
  return out;
}

function words(s) {
  return String(s || '').toLowerCase().match(/[a-z0-9']+/g) || [];
}

/** Share of `a`'s words that also appear in `b`. */
function overlap(a, b) {
  const wa = words(a);
  if (!wa.length) return 0;
  const wb = new Set(words(b));
  return wa.filter((w) => wb.has(w)).length / wa.length;
}

/**
 * Whether to use the model's asks. For a numbered letter the rules already find the items, so the model must
 * cover every item (it may restate them, not drop or merge them away).
 */
export function chooseAsks(det, modelAsks) {
  if (!modelAsks.length) return { useModel: false, reason: 'no model asks' };
  if (det.method === 'list' && det.asks.length >= 2) {
    if (modelAsks.length < det.asks.length - 1 || modelAsks.length > det.asks.length + 3) return { useModel: false, reason: 'item count differs' };
    const missed = det.asks.filter((d) => !modelAsks.some((m) => overlap(d.quote, m.quote) >= 0.5 || overlap(m.quote, d.quote) >= 0.8));
    if (missed.length) return { useModel: false, reason: `item ${missed[0].n} not covered` };
  }
  return { useModel: true };
}

const REASON_ORDER = { conflict: 0, address: 1, reference: 1, date: 2, time: 2, checked: 3, columns: 3, coverage: 3, check: 3, wording: 4 };

function topReasons(reasons = [], n = 3) {
  return [...reasons].sort((a, b) => (REASON_ORDER[a.kind] ?? 5) - (REASON_ORDER[b.kind] ?? 5)).slice(0, n);
}

/** Period phrases of an ask ("since the beginning of the program", "from 2020 through 2025"), without its subject. */
export function periodCues(text) {
  const src = String(text || '');
  const cues = [];
  for (const re of [/\bsince [^,.;:]{3,60}/gi, /\bfrom [^,.;:]{0,40}?(?:19|20)\d\d[^,.;:]{0,40}/gi, /\b(?:in|for|during) (?:19|20)\d\d\b/gi, /\b(?:last|past|previous) \w+ (?:years?|months?)\b/gi]) {
    for (const m of src.matchAll(re)) cues.push(m[0]);
  }
  return cues.join(' ');
}

function compactSource(m) {
  if (!m) return null;
  return {
    id: m.source.id,
    title: m.source.title,
    url: m.source.url,
    kind: m.source.kind,
    verdict: m.verdict,
    score: m.score,
    coverage: m.coverage,
    reasons: topReasons(m.reasons),
    ...(m.checked ? { checked: m.checked } : {}),
  };
}

function compactShared(s) {
  if (!s) return null;
  return { issueKey: s.issueKey, n: s.n, askId: s.askId, verdict: s.verdict, score: s.score, text: String(s.text || '').slice(0, 160), reasons: topReasons(s.reasons) };
}

/**
 * One ask with its matches and outcome. A clerk's outcome (edited) and a closed item (done) are kept.
 * Used when preparing a request and when re-checking one item after the requester clarifies it.
 */
export function buildAsk(raw, { id, prev = null, matchText, matchQuote = raw.quote, sources = [], others = [], openAsks = [], todayYear, checks = null, pending = null }) {
  const text = matchText || raw.text;
  const keep = prev?.outcome === 'done' || prev?.edited;
  // A model's check of the published matches (when there is one) can only make them more careful.
  const published = applyChecks(matchPublished(text, sources, { todayYear, periodText: matchQuote }), id, checks, keep ? null : pending, { text: raw.text, quote: matchQuote });
  const shared = matchAsks({ text, quote: matchQuote }, others);
  const base = { ...raw, edited: Boolean(keep), outcome: prev?.outcome };
  const decision = decideOutcome(base, published, shared, { todayYear });
  const ask = {
    id,
    n: raw.n,
    text: prev?.edited && prev.text ? prev.text : raw.text,
    quote: raw.quote,
    label: prev?.label || raw.label || null,
    outcome: decision.outcome,
    why: prev?.outcome === 'done' ? (prev.why || 'Answered.') : decision.why,
    edited: Boolean(prev?.edited),
    searchTask: prev?.searchTask || (decision.with?.searchTask ?? null),
  };
  if (prev?.doneNote) ask.doneNote = prev.doneNote;
  const keepRef = (k) => (keep && prev?.[k] ? prev[k] : null);
  const src = decision.source ? compactSource(decision.source) : keepRef('source');
  const partial = decision.partial ? compactSource(decision.partial) : keepRef('partial');
  const helpful = decision.helpful ? compactSource(decision.helpful) : keepRef('helpful');
  if (src) ask.source = src;
  if (partial) ask.partial = partial;
  if (helpful) ask.helpful = helpful;
  if (decision.with) {
    ask.shared = compactShared(decision.with);
    const other = openAsks.find((o) => o.issueKey === decision.with.issueKey && o.n === decision.with.n);
    if (other?.searchTask && !ask.searchTask) ask.searchTask = other.searchTask;
  } else if (keep && prev?.shared) {
    ask.shared = prev.shared;
  }
  if (decision.outcome === 'clarify') {
    ask.missing = decision.missing || prev?.missing || null;
    ask.question = prev?.question || raw.question || clarificationQuestion(ask, ask.missing || []);
  }
  const related = [];
  for (const m of published) if (m.verdict === 'related' && related.length < 1 && m.source.id !== ask.source?.id) related.push({ kind: 'source', ...compactSource(m) });
  for (const sh of shared) if (sh.verdict === 'related' && related.length < 3) related.push({ kind: 'request', ...compactShared(sh) });
  // A clerk can choose "published" for an item only when there is something published to point to.
  if (!ask.source && !ask.partial && !ask.helpful && published[0]) ask.candidate = compactSource(published[0]);
  if (related.length) ask.related = related;
  return ask;
}

/**
 * @param input.request   { key, summary, description, received }
 * @param input.settings  { jurisdiction, closures, targetDays, office, track }
 * @param input.modelSplit optional output of the model split (llm.js)
 * @param input.sources   published sources (indexed or raw)
 * @param input.openAsks  asks of other open requests [{ issueKey, n, id, text, outcome, searchTask }]
 * @param input.previous  the stored state, if any (keeps clerk edits, events, search tasks)
 * @param input.today     ISO date
 */
export function prepareRequest(input) {
  const { request, settings = {}, modelSplit = null, sources = [], openAsks = [], previous = null, checks = null } = input;
  const today = input.today || new Date().toISOString().slice(0, 10);
  const todayYear = Number(today.slice(0, 4));
  const jurisdiction = getJurisdiction(settings.jurisdiction).id;
  const track = previous?.track ?? settings.track ?? null;
  const received = previous?.receivedSource === 'clerk' && previous.received ? previous.received : request.received;
  const events = previous?.events || [];
  const rule = ruleFor(jurisdiction, received, track);
  const deadline = computeDeadline(rule, received, events, { closures: settings.closures || [], targetDays: settings.targetDays || 10 });

  const text = `${request.description || ''}`.trim() || `${request.summary || ''}`;
  const det = splitRequest(text);
  const modelAsks = verifiedModelAsks(text, modelSplit);
  const choice = chooseAsks(det, modelAsks);
  const useModel = choice.useModel;
  const rawAsks = useModel ? modelAsks : det.asks.map((a) => ({ ...a, label: null }));
  const context = (useModel ? modelSplit.context : det.context) || '';
  const prevById = new Map((previous?.asks || []).map((a) => [a.id, a]));

  const others = openAsks.filter((a) => a.issueKey !== request.key).map((a) => (a.vec ? a : indexAsk(a)));
  const asks = [];
  const linkKeys = new Set();
  const pending = [];
  rawAsks.forEach((raw, i) => {
    const id = askId(raw.n, raw.quote);
    const prev = prevById.get(id);
    // An item the requester's answer rewrote keeps that wording when the request is prepared again, and is matched
    // on it alone (as when it was rewritten); otherwise the answer would be lost and the item would ask again.
    const clarified = prev?.clarifiedFrom && !prev.edited && prev.outcome !== 'done' ? prev : null;
    // Built like recheckAsk's item: the model's reading of the old wording (scope, missing, question) no longer applies.
    const item = clarified ? { n: raw.n, text: clarified.text, quote: raw.quote, label: clarified.label || raw.label || null } : raw;
    // A model's restatement already stands alone; only a period stated once for the whole letter is carried over
    // (a summary of the whole request would pull every item toward the same sources).
    const matchText = clarified
      ? clarified.text
      : useModel
        ? [raw.text, periodCues(context)].filter(Boolean).join(' ')
        : [raw.text, raw.refersToPrevious && i > 0 ? periodCues(rawAsks[i - 1].text) : '', context].filter(Boolean).join(' ');
    const ask = buildAsk(item, { id, prev, matchText, matchQuote: clarified ? null : raw.quote, sources, others, openAsks, todayYear, checks, pending });
    if (prev?.clarifiedFrom) {
      ask.clarifiedFrom = prev.clarifiedFrom;
      ask.clarifiedOn = prev.clarifiedOn || null;
    }
    if (ask.shared?.issueKey) linkKeys.add(ask.shared.issueKey);
    asks.push(ask);
  });

  const counts = {};
  for (const a of asks) counts[a.outcome] = (counts[a.outcome] || 0) + 1;
  const j = getJurisdiction(jurisdiction);
  const replyRule = { ...rule, shortName: j.shortName };
  const replyBlocks = draftReply({ request: { ...request, received }, deadline, rule: replyRule, asks, office: settings.office });
  const noteBlocks = preparedNote({ deadline, rule: replyRule, asks, links: [...linkKeys] });

  return {
    state: {
      version: STATE_VERSION,
      hash: requestHash(request),
      jurisdiction,
      track,
      received,
      receivedSource: previous?.receivedSource || 'created',
      events,
      deadline: {
        due: deadline.due,
        originalDue: deadline.originalDue,
        state: deadline.state,
        steps: deadline.steps,
        acknowledgmentDue: deadline.acknowledgmentDue,
        extended: deadline.extended,
        closeBy: deadline.closeBy,
        target: Boolean(deadline.target),
      },
      method: useModel ? 'model' : det.method,
      modelNote: modelSplit && !useModel ? choice.reason : null,
      context: context || null,
      instructions: (useModel ? modelSplit.instructions : det.instructions)?.slice(0, 5) || [],
      asks,
      counts,
      links: [...linkKeys],
      replyEdited: previous?.hash === requestHash(request) ? previous?.replyEdited || null : null,
      sent: previous?.sent || [],
      preparedAt: input.now || new Date().toISOString(),
      stopped: false,
    },
    replyBlocks,
    noteBlocks,
    // Published matches a model has not checked yet: [{ key, askId, sourceId, text, quote }]
    pending,
  };
}

/**
 * Look-alike requests that were prepared before this one and still read "search" for the item this request now
 * shares with them. Preparing them again makes both requests show the shared search. Stopped requests, and items a
 * clerk edited or closed, are left alone.
 * @param asks      this request's prepared asks
 * @param requests  other open requests [{ issueKey, state }]
 */
export function staleLookalikes(asks, requests) {
  const byKey = new Map((requests || []).map((r) => [r.issueKey, r]));
  const keys = [];
  for (const a of asks || []) {
    const k = a.shared?.issueKey;
    if (!k || keys.includes(k)) continue;
    const other = byKey.get(k)?.state;
    if (!other?.asks || other.stopped) continue;
    const theirs = other.asks.find((o) => o.id === a.shared.askId) || other.asks.find((o) => o.n === a.shared.n);
    if (theirs?.outcome === 'search' && !theirs.edited) keys.push(k);
  }
  return keys;
}

/** Re-derive the reply for a stored state (after a clerk edits an outcome or question). */
export function replyFor(state, request, settings = {}) {
  const j = getJurisdiction(state.jurisdiction);
  const rule = { ...ruleFor(state.jurisdiction, state.received, state.track), shortName: j.shortName };
  return draftReply({ request: { ...request, received: state.received }, deadline: state.deadline, rule, asks: state.asks, office: settings.office });
}
