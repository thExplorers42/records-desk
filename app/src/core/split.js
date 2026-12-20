// Split a records request into the separate things it asks for ("asks").
// Deterministic: used on its own when no model is available, and to check a model's output.
// AI-drafted requests are usually a letter: greeting, legal preamble, a numbered list of asks, then
// instructions (format, fees, exemptions) and a signature. Only the list items are asks.

import { scrubContacts } from './text.js';

const GREETING = /^(dear\b|to whom it may concern|hello\b|hi\b|good (morning|afternoon)\b|attn\b|attention\b|re:|subject:)/i;
const CLOSING = /^(sincerely|regards|best regards|kind regards|respectfully|thank you|thanks|yours (truly|faithfully|sincerely)|best,|cheers)\b/i;
const ITEM = /^\s*(?:\(?(\d{1,2})[.)]|\((\d{1,2})\)|([a-z])[.)]\s|\(([a-z])\)|([ivx]{1,4})[.)]\s|[-*•●▪–]\s)/i;

// Paragraphs that tell the office how to respond rather than what to find.
const INSTRUCTION = new RegExp([
  'fee', 'waive', 'waiver', 'cost', 'invoice me', 'electronic(ally)? (format|copies|form)', 'pdf', 'excel', 'native format',
  'exemption', 'withh[eo]ld', 'redact', 'segregable', 'deny', 'denial', 'appeal', 'statutory (deadline|time)',
  'contact me', 'call me', 'questions', 'clarif', 'rolling basis', 'as they become available', 'acknowledg',
  'within (five|5|ten|10|twenty|20) (business|working)? ?days', 'privilege log',
].join('|'), 'i');

const PREAMBLE = /(pursuant to|under the|in accordance with).{0,80}(act|law|statute|ilcs|u\.s\.c|code|foia|cpra|pia|foil)|i (hereby )?(request|am requesting|would like to request|seek|am seeking)|please provide|request(ing)? (copies|access|the following)|the following (public )?records/i;

function normaliseLines(text) {
  return scrubContacts(text)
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
    asks = items.map((it) => it.lines.join(' ').replace(/\s+/g, ' ').trim()).filter((t) => t.length > 3);
    for (const t of trailing) for (const s of sentences(t)) if (INSTRUCTION.test(s)) instructions.push(s);
  } else {
    // Prose: keep sentences that ask for records, drop instructions.
    method = 'prose';
    const all = [...preambleParts, ...items.map((it) => it.lines.join(' ')), ...trailing].join(' ');
    const parts = [];
    for (const s of sentences(all)) {
      if (INSTRUCTION.test(s) && !/\brecords?\b.*\b(of|for|about|showing|regarding)\b/i.test(s)) { instructions.push(s); continue; }
      parts.push(s);
    }
    // "I request A; B; and C" -> three asks when the parts are long enough to stand alone.
    const joined = parts.join(' ');
    const afterColon = joined.split(/:\s+/).slice(1).join(': ');
    const semi = (afterColon || joined).split(/;\s+(?:and\s+)?/).map((s) => s.trim()).filter((s) => s.length > 12);
    asks = semi.length >= 2 ? semi : [joined.trim()].filter(Boolean);
  }

  return {
    asks: asks.map((t, i) => ({ n: i + 1, text: cleanAsk(t), quote: t })),
    context,
    instructions,
    method,
    preamble: PREAMBLE.test(preamble) ? preamble : '',
  };
}

function cleanAsk(t) {
  return t
    .replace(/^(?:any and all|all|any)\s+/i, (m) => m) // keep scope words; they matter for clarity checks
    .replace(/\s*[;,]\s*(and|or)?\s*$/i, '')
    .replace(/\.$/, '')
    .trim();
}

/** Whitespace-insensitive check that `quote` appears in `source`. Used to verify a model's quotes. */
export function quoteAppears(source, quote) {
  const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const q = norm(quote);
  return q.length > 0 && norm(source).includes(q);
}
