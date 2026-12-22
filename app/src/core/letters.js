// Messages to requesters and internal notes. Neutral wording; every legal statement comes from the configured
// rule with its citation. Nothing here is sent automatically: the clerk reviews and sends.
// Output is a list of blocks (paragraphs, items, links) that renders as plain text, UI Kit, or Atlassian
// Document Format (adf.js).

import { formatDate } from './deadlines.js';
import { summaryLine } from './outcomes.js';

const p = (text) => ({ type: 'p', text });
/**
 * The sentence a requester reads about what a published source lacks, built from a model's short phrase
 * ("fine amounts or payment status") so the wording stays plain and consistent.
 */
export function gapSentence(missing) {
  const m = String(missing || '').replace(/\s+/g, ' ').trim().slice(0, 120)
    .replace(/^["'\s]+|["'.\s]+$/g, '')
    .replace(/^(?:it\s+)?(?:does not|doesn't)\s+(?:have|include|show|give|list|contain)\s+/i, '');
  if (!m) return '';
  // "a, b, c" from a model reads as a list: "a, b or c".
  // Not a list when a part starts with a digit ("July 1, 2014") or is long, or the list already has its "or"/"and".
  const parts = m.split(/\s*,\s*/).filter(Boolean);
  const list = parts.length >= 2 && parts.every((x) => !/^\d/.test(x) && x.split(' ').length <= 6) && !/\b(?:or|and)\s/i.test(parts[parts.length - 1]);
  const phrase = list ? `${parts.slice(0, -1).join(', ')} or ${parts[parts.length - 1]}` : m;
  return `It does not include ${phrase.charAt(0).toLowerCase()}${phrase.slice(1)}.`;
}


function itemTitle(ask) {
  const t = String(ask.label || ask.text || '').replace(/\s+/g, ' ').trim();
  if (t.length <= 120) return t;
  // A long ask that lists its details ("including. - Name … - Date …") is titled by its lead-in.
  const list = t.search(/\s[-•*]\s/);
  if (list >= 40 && list <= 117) return `${t.slice(0, list).replace(/[\s,;:.-]+$/, '')}…`;
  const cut = t.slice(0, 117);
  return `${cut.slice(0, cut.lastIndexOf(' ') > 60 ? cut.lastIndexOf(' ') : 117).replace(/[\s,;:.-]+$/, '')}…`;
}

function referralLine(rule) {
  if (!rule.referral?.allowed) return null;
  if (rule.id === 'us-il') {
    return `Under ${rule.referral.citation}, a public body does not have to copy records that are published on its website. If you cannot reasonably access a published record online, reply to this message and say so, and we will make it available to you.`;
  }
  return `Records that are already published are linked above${rule.referral.citation ? ` (${rule.referral.citation})` : ''}. If you cannot access them online, reply to this message and we will provide copies.`;
}

/** The reply to one requester, assembled from the outcomes of their asks. */
export function draftReply({ request, deadline, rule, asks, office = 'Records office' }) {
  const blocks = [];
  blocks.push(p('Hello,'));
  const received = request.received ? ` on ${formatDate(request.received)}` : '';
  blocks.push(p(asks.length > 1
    ? `Thank you for your request, received${received}. We have read it as ${asks.length} separate items and set out where each one stands below.`
    : `Thank you for your request, received${received}.`));

  let anyPublished = false;
  let anyPending = false;
  for (const ask of asks) {
    const lines = [];
    if (ask.outcome === 'published' && ask.source) {
      anyPublished = true;
      lines.push(named(`This is already published: ${ask.source.title}.`, ask.source));
    } else if (ask.outcome === 'clarify') {
      anyPending = true;
      lines.push(ask.question || `To search for item ${ask.n}, could you tell us a little more about the records you need?`);
      if (ask.helpful) {
        lines.push(named(`Some related information is already published: ${ask.helpful.title}.`, ask.helpful));
      }
    } else if (ask.outcome === 'done') {
      lines.push(ask.doneNote || 'We have responded to this item.');
    } else {
      anyPending = true;
      if (ask.partial) {
        anyPublished = true;
        const gap = ask.partial.reasons?.find((r) => r.kind === 'conflict');
        lines.push(named(`Part of this is already published: ${ask.partial.title}.${gap ? ` ${gap.text}` : ''}`, ask.partial));
        lines.push('We are gathering the rest.');
      } else {
        lines.push('We are gathering these records.');
      }
    }
    blocks.push({ type: 'item', n: ask.n, title: itemTitle(ask), lines });
  }

  const ref = anyPublished ? referralLine(rule) : null;
  if (ref) blocks.push(p(ref));
  if (anyPending && deadline?.due) {
    const settled = asks.some((a) => a.outcome === 'published' || a.outcome === 'done');
    blocks.push(p(`We will respond${settled ? ' on the remaining items' : ''} by ${formatDate(deadline.due)}.`));
  }
  if (asks.some((a) => a.outcome === 'clarify') && rule.clarification?.effect && rule.clarification.effect !== 'none') {
    blocks.push(p(rule.clarification.effect === 'pause'
      ? 'While we wait for your answer, the time to respond is paused, as the law allows.'
      : 'The time to respond starts again when we receive your answer.'));
  }
  blocks.push(p(`Kind regards,\n${office}`));
  return blocks;
}

// Sentence openers that are never proper nouns, so they can be lower-cased after "because".
/**
 * A sentence that names a published source, with the link kept beside it. Plain text puts the address on the next
 * line; the Jira comment links the title inside the sentence, so the title is written once.
 */
function named(text, source) {
  return source?.url ? { text, link: { title: source.title, url: source.url } } : text;
}

const OPENERS = new Set(['the', 'a', 'an', 'our', 'we', 'this', 'these', 'those', 'it', 'its', 'there', 'they', 'their', 'some', 'many', 'most', 'all', 'each', 'several', 'staff', 'records', 'your', 'you', 'more', 'other']);

/**
 * A reason as a clerk types it, made to follow "because": "The records are stored off site." becomes
 * "the records are stored off site". A leading "because" and the final full stop go; names keep their capitals.
 */
export function reasonClause(reason) {
  let r = String(reason || '').replace(/\s+/g, ' ').trim().replace(/^because\s+/i, '').replace(/[\s.;,:]+$/, '');
  const first = r.split(' ')[0] || '';
  if (/^[A-Z][a-z]*$/.test(first) && OPENERS.has(first.toLowerCase())) r = first.toLowerCase() + r.slice(first.length);
  return r;
}

/** Notice of an extension, with the reason and the new date. */
export function extensionNotice({ rule, deadline, reason, office = 'Records office' }) {
  const blocks = [p('Hello,')];
  const clause = reasonClause(reason);
  const why = clause ? ` because ${clause}` : '';
  blocks.push(p(`We need more time to respond to your request${why}. We will respond by ${formatDate(deadline.due)}${rule.extension?.citation ? ` (${rule.extension.citation})` : ''}.`));
  blocks.push(p(`Kind regards,\n${office}`));
  return blocks;
}

/** Release message for one requester when a shared search is complete. */
export function releaseNotice({ ask, files = [], page = null, office = 'Records office' }) {
  const blocks = [p('Hello,')];
  blocks.push(p(`The records for item ${ask.n} of your request (${itemTitle(ask)}) are ready.${files.length ? ` They are attached: ${files.join(', ')}.` : ''}`));
  if (page) blocks.push({ type: 'item', n: ask.n, title: 'Also published', lines: [named(`These records are now published for everyone: ${page.title}.`, page)] });
  blocks.push(p(`Kind regards,\n${office}`));
  return blocks;
}

/** The other way a search ends: nothing was found. States only that; it is not a denial and cites no exemption. */
export function noRecordsNotice({ ask, partial = null, office = 'Records office' }) {
  const blocks = [p('Hello,')];
  blocks.push(p(`We searched for the records in item ${ask.n} of your request (${itemTitle(ask)}) and did not find any${partial ? ' beyond what is already published' : ''}.`));
  if (partial) blocks.push({ type: 'item', n: ask.n, title: 'Already published', lines: [named(`${partial.title}.`, partial)] });
  blocks.push(p(`Kind regards,\n${office}`));
  return blocks;
}

/** Internal note summarising what One Search did. Visible to agents only. */
export function preparedNote({ deadline, rule, asks, links = [] }) {
  const blocks = [];
  blocks.push(p(`One Search prepared this request.`));
  if (deadline?.due) {
    const step = deadline.steps?.find((s) => s.citation);
    blocks.push(p(`Due ${formatDate(deadline.due)}${step ? ` (${rule.shortName}, ${step.citation})` : ''}. The due date field was set to match.`));
  }
  blocks.push(p(`${asks.length ? summaryLine(asks) : 'No items'}.`));
  if (links.length) blocks.push(p(`Linked to ${links.join(', ')} (same records).`));
  blocks.push(p('A reply is drafted in the One Search panel. Nothing has been sent to the requester.'));
  return blocks;
}

/** Plain text rendering (previews, tests, Rovo answers). */
export function toText(blocks) {
  const out = [];
  for (const b of blocks) {
    if (b.type === 'p') out.push(b.text);
    else if (b.type === 'item') {
      out.push(`${b.n}. ${b.title}`);
      for (const l of b.lines) out.push(typeof l === 'string' ? `   ${l}` : `   ${l.text}${l.link?.url ? `\n   ${l.link.url}` : ''}`);
      for (const k of b.links || []) out.push(`   ${k.title}: ${k.url}`);
    }
  }
  return out.join('\n\n');
}
