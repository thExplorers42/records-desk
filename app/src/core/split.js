// Split a records request into the separate things it asks for ("asks").
// Deterministic: used on its own when no model is available, and to check a model's output.
// AI-drafted requests are usually a letter: greeting, legal preamble, a numbered list of asks, then
// instructions (format, fees, exemptions) and a signature. Only the list items are asks.

import { scrubContacts, tokens } from './text.js';

const GREETING = /^(dear\b|to whom it may concern|hello\b|hi\b|good (morning|afternoon)\b|attn\b|attention\b|re:|subject:)/i;
const CLOSING = /^(sincerely|regards|best regards|kind regards|respectfully|thank you|thanks|yours (truly|faithfully|sincerely)|best,|cheers)\b/i;
const ITEM = /^\s*(?:\(?(\d{1,2})(?:\.\)|[.)])|\((\d{1,2})\)|([a-z])[.)]\s|\(([a-z])\)|([ivx]{1,4})[.)]\s|[-*•●▪–]\s)/i;

// Paragraphs that tell the office how to respond rather than what to find.
const INSTRUCTION = new RegExp([
  'fee', 'waive', 'waiver', 'cost', 'invoice me', 'electronic(ally)? (format|copies|form)', 'pdf', 'excel', 'native format',
  'exemption', 'withh[eo]ld', 'redact', 'segregable', 'deny', 'denial', 'appeal', 'statutory (deadline|time)',
  'contact me', 'call me', 'questions', 'clarif', 'rolling basis', 'as they become available', 'acknowledg',
  'within (five|5|ten|10|twenty|20) (business|working)? ?days', 'privilege log',
].join('|'), 'i');

const PREAMBLE = /(pursuant to|under the|in accordance with).{0,80}(act|law|statute|ilcs|u\.s\.c|code|foia|cpra|pia|foil)|i (hereby )?(request|am requesting|would like to request|seek|am seeking)|please provide|request(ing)? (copies|access|the following)|the following (public )?records/i;

// Words about how to answer (format, fees, process) or polite chatter, not about which records.
const HOW_WORDS = new Set(`excel csv spreadsheet machine readable export prefer preferred format native electronic pdf
fee waive waiver cost invoice exemption exempt withhold redact redaction deny denial denying appeal contact question
clarify clarification rolling acknowledge acknowledgment business working day five ten twenty file let know feel free
hesitate reach appreciate appreciated advance soon asap convenience best way able unable thank before after send via
receive receiving response time timely statutory deadline extension extend copy hard paper inspect`.split(/\s+/));

function contentTokens(sentence) {
  return tokens(sentence).filter((t) => !HOW_WORDS.has(t) && !/^\d+$/.test(t));
}

/** A sentence that only says how to respond (format, fees, contact), not what to find. */
function isInstruction(sentence) {
  return INSTRUCTION.test(sentence) || /\blet (me|us) know\b|\bfeel free\b/i.test(sentence)
    ? contentTokens(sentence).length <= 2
    : false;
}

/** A sentence that only invokes the law ("This is a request under the Illinois FOIA (5 ILCS 140)."). */
function isPreambleOnly(sentence) {
  return PREAMBLE.test(sentence) && contentTokens(sentence).length <= 1;
}

const ELABORATION = /^(specifically|for each|for every|for all of|this (should |would |may )?includes?|please include|including|in particular|namely|such as|note:|this may be included)/i;

/**
 * Inline enumerations ("f1. A list ... 2. Number of ... 3. Amount of ...", "1.) ... 2.) ...", "(1) ... (2) ...")
 * become one item per line, when the numbers run 1, 2, 3 in order.
 */
function unfoldInlineLists(text) {
  return String(text || '').split('\n').map((para) => {
    const re = /(^|[\s:;,]|[a-z])(\(?)(\d{1,2})(\.\)|\.|\))(?=\s+\S)/g;
    const hits = [];
    let m;
    while ((m = re.exec(para))) hits.push({ n: Number(m[3]), at: m.index + m[1].length, prefix: m[1] });
    // Longest run 1,2,3,... in order of position.
    let best = [];
    for (let i = 0; i < hits.length; i += 1) {
      if (hits[i].n !== 1) continue;
      const run = [hits[i]];
      for (let j = i + 1; j < hits.length; j += 1) if (hits[j].n === run[run.length - 1].n + 1) run.push(hits[j]);
      if (run.length > best.length) best = run;
    }
    if (best.length < 2) return para;
    let out = '';
    let last = 0;
    for (const h of best) {
      const before = para.slice(last, h.at);
      // A stray letter glued to "1." ("f1.") is a typo; drop it.
      out += h.prefix && /[a-z]/.test(h.prefix) && h === best[0] && /^\s*[a-z]?$/i.test(para.slice(0, h.at)) ? '' : before;
      out += '\n';
      last = h.at;
    }
    return out + para.slice(last);
  }).join('\n');
}

function normaliseLines(text) {
  return scrubContacts(unfoldInlineLists(text))
    .replace(/\r\n?/g, '\n')
    .replace(/\u00a0/g, ' ')
    .split('\n')
    .map((l) => l.replace(/\s+$/g, ''));
}

/** Strip a leading list marker such as "1.", "(2)", "b)", "iv.", "-". */
export function stripMarker(line) {
  return line.replace(ITEM, '').trim();
}

function markerLevel(line) {
  const m = ITEM.exec(line);
  if (!m) return null;
  if (m[1] || m[2]) return 1; // numbers: top level
  if (m[5]) return 2; // roman numerals: nested
  if (m[3] || m[4]) return 2; // letters: nested
  return 3; // bullets: nested under numbers, top level when alone
}

function sentences(paragraph) {
  return paragraph
    .split(/(?<=[.;?!])\s+(?=[A-Z(])/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/** Context that applies to every ask: a timeframe or place stated once in the preamble. */
function preambleContext(preamble) {
  const out = [];
  const range = preamble.match(/\b(?:from|between|for the period|during|since|covering)\b[^.;:]{0,80}?(?:\b(19|20)\d\d\b|present|today)[^.;:]{0,40}/i);
  if (range) out.push(range[0].trim());
  return out.join('; ');
}

/**
 * @returns {{ asks: Array<{ n: number, text: string, quote: string }>, context: string, instructions: string[], method: string }}
 */
export function splitRequest(text) {
  const lines = normaliseLines(text);
  const body = [];
  let closed = false;
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) { body.push(''); continue; }
    if (CLOSING.test(line)) { closed = true; continue; }
    if (closed) continue; // signature block
    if (GREETING.test(line) && line.length < 120) continue;
    body.push(raw);
  }

  // Group list items. Continuation lines (no marker) belong to the current item.
  const items = [];
  const preambleParts = [];
  const trailing = [];
  let current = null;
  let topLevel = null;
  for (const raw of body) {
    const line = raw.trim();
    if (!line) { if (current) current.closedByBlank = true; continue; }
    const level = markerLevel(raw);
    if (level !== null) {
      if (topLevel === null) topLevel = level;
      if (level <= topLevel || !current) {
        current = { lines: [stripMarker(line)], closedByBlank: false };
        items.push(current);
      } else {
        current.lines.push(stripMarker(line)); // nested detail of the current ask
      }
      continue;
    }
    if (current && !current.closedByBlank) {
      current.lines.push(line);
    } else if (items.length === 0) {
      preambleParts.push(line);
    } else {
      trailing.push(line);
      current = null;
    }
  }

  const preamble = preambleParts.join(' ');
  const context = preambleContext(preamble);
  const instructions = [];

  let asks = [];
  let method = 'list';
  if (items.length >= 2) {
    for (const it of items) {
      const kept = [];
      for (const sentence of sentences(it.lines.join(' ').replace(/\s+/g, ' ').trim())) {
        if (kept.length && isInstruction(sentence)) instructions.push(sentence);
        else kept.push(sentence);
      }
      const t = kept.join(' ').trim();
      if (t.length > 3) asks.push(t);
    }
    for (const t of trailing) for (const sentence of sentences(t)) if (isInstruction(sentence) || INSTRUCTION.test(sentence)) instructions.push(sentence);
  } else {
    // Prose: keep sentences that ask for records, drop preamble and instructions, attach elaborations.
    method = 'prose';
    const all = [...preambleParts, ...items.map((it) => it.lines.join(' ')), ...trailing].join(' ');
    const parts = [];
    for (const sentence of sentences(all)) {
      if (isPreambleOnly(sentence)) continue;
      if (isInstruction(sentence)) { instructions.push(sentence); continue; }
      parts.push(sentence);
    }
    // "I request A; B; and C" -> three asks when the parts are long enough to stand alone.
    const joined = parts.join(' ');
    const afterColon = joined.split(/:\s+/).slice(1).join(': ');
    const semi = (afterColon || joined).split(/;\s+(?:and\s+)?/).map((s) => s.trim()).filter((s) => s.length > 12);
    asks = semi.length >= 2 ? semi : [joined.trim()].filter(Boolean);
  }

  return {
    asks: asks.map((t, i) => ({
      n: i + 1,
      text: cleanAsk(t),
      quote: t,
      refersToPrevious: i > 0 && REFERS_BACK.test(t),
    })),
    context,
    instructions,
    method,
    preamble: PREAMBLE.test(preamble) ? preamble : '',
  };
}

const REFERS_BACK = /\b(?:the same (?:data|information|records?|items?)|same as (?:above|item|#)|(?:requested|listed|described) above|the above|items? \d+(?:\s*[-–]\s*\d+)? above)\b/i;

// Leading legal or polite wrapping around the actual ask.
const LEAD_IN = [
  /^(?:under|pursuant to|in accordance with|per)\b[^,]{0,140}?(?:act|law|ilcs|statute|code|foia)[^,]{0,40},\s*/i,
  /^(?:please consider this (?:a|my) [^:]{0,80}(?:request|letter) for the following records?:?\s*)/i,
  /^(?:i|we)\s+(?:hereby\s+)?(?:would like to\s+)?(?:formally\s+)?(?:request|am requesting|are requesting|seek|am seeking|ask for)\s+(?:that\s+)?(?:access to and\/or a copy of|access to and\/or copies of|a copy of|copies of|access to|the following(?: public)? records?:?)?\s*/i,
  /^(?:requesting|request for|please (?:provide|send)(?: me)?(?: with)?)\s+(?:a copy of\s+|copies of\s+)?/i,
  /^(?:public records information on\s+)/i,
];

function cleanAsk(t) {
  let out = String(t).trim();
  for (let pass = 0; pass < 2; pass += 1) for (const re of LEAD_IN) out = out.replace(re, '');
  out = out
    .replace(/\s*[;,]\s*(and|or)?\s*$/i, '')
    .replace(/\.$/, '')
    .trim();
  if (out.length < 8) out = String(t).trim().replace(/\.$/, '');
  return out.charAt(0).toUpperCase() + out.slice(1);
}

/** Whitespace-insensitive check that `quote` appears in `source`. Used to verify a model's quotes. */
export function quoteAppears(source, quote) {
  const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const q = norm(quote);
  return q.length > 0 && norm(source).includes(q);
}
