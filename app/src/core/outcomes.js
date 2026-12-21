// What to do with each ask. Pure functions; the clerk can change any outcome.
//   published  already published: reply with the link
//   shared     the same records another open request is waiting for: work them once
//   search     records must be gathered (a search task)
//   clarify    too broad to search: ask the requester a specific question
//   done       handled (set by the clerk or after release)

import { askPeriod } from './coverage.js';

export const OUTCOMES = ['published', 'shared', 'search', 'clarify', 'done'];

export const OUTCOME_LABEL = {
  published: 'Published',
  shared: 'Shared',
  search: 'Search',
  clarify: 'Clarify',
  done: 'Done',
};

/** An item to search for where part of what it asks is already published (the reply links that part now). */
export function isPartlyPublished(ask) {
  return ask?.outcome === 'search' && Boolean(ask.partial);
}

/** The item's lozenge: "Partly published" says more than "Search" when the reply already links part of it. */
export function outcomeLabelOf(ask) {
  return isPartlyPublished(ask) ? 'Partly published' : (OUTCOME_LABEL[ask?.outcome] || ask?.outcome || '');
}

// The order a clerk reads a letter in: what can be answered now first, then the work left.
const SUMMARY = [
  ['published', 'already published', 'already published'],
  ['partly', 'partly published', 'partly published'],
  ['shared', 'shared with another request', 'shared with other requests'],
  ['search', 'needs a search', 'need a search'],
  ['clarify', 'needs clarification', 'need clarification'],
  ['done', 'answered', 'answered'],
];

/** Items per kind, with partly published items counted apart from the ones with nothing published. */
export function itemCounts(asks = []) {
  const counts = {};
  for (const a of asks) {
    const k = isPartlyPublished(a) ? 'partly' : a.outcome;
    counts[k] = (counts[k] || 0) + 1;
  }
  return counts;
}

/** "6 items: 1 already published, 1 partly published, 4 need a search" (panel, Today, internal note, Rovo). */
export function summaryLine(asks = []) {
  const counts = itemCounts(asks);
  const parts = SUMMARY.filter(([k]) => counts[k]).map(([k, one, many]) => `${counts[k]} ${counts[k] === 1 ? one : many}`);
  return `${asks.length} item${asks.length === 1 ? '' : 's'}${parts.length ? `: ${parts.join(', ')}` : ''}`;
}

const ALL_SCOPE = /^\s*(?:all|any and all|any|every)\b|\b(?:all|any and all)\s+(?:records|documents|communications|correspondence|e-?mails?|messages|information|files|data)\b|\b(?:and|&)\s+records\b/i;
const NAMED_FORM = /\b(?:list|listing|spreadsheet|count|counts|number|total|totals|amount|map|schedule|report|manual|manuals|polic(?:y|ies)|agreement|agreements|contract|contracts|ordinance|minutes|budget|footage|video|photo|photos|log|logs|invoice|invoices|permit|permits|license|licenses|inspection|inspections|application|applications)\b/i;
const COMMS = /\b(?:communications|correspondence|e-?mails?|text messages|messages)\b/i;

/**
 * Too broad to search as written? Returns what is missing, or null.
 * "All Red Light Camera and Speed Camera Violation Fines & Records" → ['a period', 'the kind of record'].
 */
export function breadth(text, todayYear = new Date().getUTCFullYear()) {
  const t = String(text || '');
  const period = askPeriod(t, todayYear);
  const missing = [];
  const scopeAll = ALL_SCOPE.test(t);
  if (COMMS.test(t)) {
    if (!period) missing.push('a period');
    if (!/\b(?:between|from|to|sent by|received by|of)\s+[A-Z]/.test(t)) missing.push('whose messages');
    if (!/\b(?:about|regarding|concerning|re:|subject|keyword|mention)/i.test(t)) missing.push('a subject or keywords');
    return missing.length >= 2 ? missing : null;
  }
  if (scopeAll && !period) missing.push('a period');
  if (scopeAll && !NAMED_FORM.test(t)) missing.push('the kind of record');
  return missing.length >= 2 ? missing : null;
}

/** A specific question for a broad ask. A model can draft a better one; this is the fallback. */
export function clarificationQuestion(ask, missing = [], hint = null) {
  const parts = [];
  if (missing.includes('the kind of record')) parts.push('which records you need (for example totals by camera, a list of tickets, or payment records)');
  if (missing.includes('a period')) parts.push('the period you are interested in (a year or a date range)');
  if (missing.includes('whose messages')) parts.push('whose messages you mean (names or job titles)');
  if (missing.includes('a subject or keywords')) parts.push('the subject or a few keywords');
  const what = parts.length ? parts.join(', and ') : 'a little more detail about the records you need';
  return `To search for item ${ask.n}, could you tell us ${what}?${hint ? ` ${hint}` : ''}`;
}

/**
 * Decide the outcome of one ask from its matches. A clerk's choice (edited) always wins.
 * @param ask        { n, text, scope?, missing?, edited?, outcome? }
 * @param published  matchPublished() results
 * @param shared     matchAsks() results
 */
export function decideOutcome(ask, published = [], shared = [], { todayYear } = {}) {
  if (ask.edited && ask.outcome) return { outcome: ask.outcome, why: 'Set by a clerk.' };
  const pub = published.find((p) => p.verdict === 'published');
  const partly = published.find((p) => p.verdict === 'partly');
  const same = shared.find((s) => s.verdict === 'same');
  // Either check can make an ask "too broad"; neither can clear the other. The rule only fires when two things are
  // missing ("All ... Fines & Records": no period, no kind of record), so a model's "specific" does not overrule it.
  const missing = ask.scope === 'broad' ? (ask.missing?.length ? ask.missing : ['the kind of record', 'a period']) : breadth(ask.text, todayYear);
  if (missing) {
    return { outcome: 'clarify', missing, why: `Too broad to search as written: it does not say ${missing.join(' or ')}.`, helpful: pub || partly || null };
  }
  if (pub) return { outcome: 'published', source: pub, why: `Already published: ${pub.source.title}.` };
  // A shared search can still start from what is published: the requester gets that link now.
  if (same) return { outcome: 'shared', with: same, partial: partly || null, why: `The same records as ${same.issueKey} item ${same.n}.${partly ? ` Part is published (${partly.source.title}).` : ''}` };
  if (partly) return { outcome: 'search', partial: partly, why: `Partly published (${partly.source.title}); the rest needs a search.` };
  return { outcome: 'search', why: 'Needs a search of the records.' };
}
