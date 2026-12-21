// Model help (Forge LLM, Claude Haiku): split a letter into asks that stand alone, label them, and draft a
// clarification question for asks that are too broad. Every quote is checked against the letter before use
// (prepare.js), and the app falls back to its own splitter when the model is off, slow or wrong.

import { chat } from '@forge/llm';
import { kvs } from '@forge/kvs';
import { hashText } from '../core/prepare.js';
import { gapSentence } from '../core/letters.js';

export const MODEL = 'claude-haiku-5-5';
// Bump when the split prompt changes, so cached splits are made again.
const SPLIT_VERSION = 'v6';

const SYSTEM = `You read public-records requests (FOIA and similar laws) for a records office and list what is being asked for.
A request can bundle several asks. Follow these rules:
- One ask per distinct set of records. Sub-points that only list the fields wanted for one record set belong to that ask.
- An opening sentence that describes the whole request in general terms, followed by the specific items that spell it out ("Specifically, ...", "including:"), is not a separate ask: list the specific items only.
- quote: copy the words of the request that make the ask exactly as written (same spelling and punctuation), 4 to 60 words. Never paraphrase in quote.
- An item that refers back to earlier items ("the same records for the Parks Department") is one ask. Do not split it into the parts it refers to.
- ask: restate the ask so it can be understood alone, in plain words, at most 25 words. For an item that refers back, write out what it asks for in its own terms ("Overtime and payroll records for the Parks Department"), naming only its own subject, never the subject of the items it refers to. Describe only what is asked for; do not remark on what is missing or unclear (that goes in missing).
- label: a short title, at most 8 words, sentence case.
- scope: "broad" only when the ask cannot be searched as written: it has no time period AND no specific kind of record, or it asks for all messages without saying whose or about what. Otherwise "specific".
- For broad asks only: missing lists what is missing, and question is one short, polite, specific question that would make the ask searchable. Address the requester as "you".
- context: a time period, place or program stated once that applies to every ask and is not already in each ask (for example "for 2020 through 2025"), or an empty string. Do not summarise the request.
- instructions: delivery or format preferences (for example "electronic copies", "Excel format"). These are not asks.
Do not comment on the requester, their motives, or how the request was written. Do not give legal advice.`;

const TOOL = {
  type: 'function',
  function: {
    name: 'record_asks',
    description: 'Record the separate asks in the request.',
    parameters: {
      type: 'object',
      properties: {
        asks: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              quote: { type: 'string' },
              ask: { type: 'string' },
              label: { type: 'string' },
              scope: { type: 'string', enum: ['specific', 'broad'] },
              missing: { type: 'array', items: { type: 'string', enum: ['a period', 'the kind of record', 'whose messages', 'a subject or keywords'] } },
              question: { type: 'string' },
            },
            required: ['quote', 'ask', 'label', 'scope'],
          },
        },
        context: { type: 'string' },
        instructions: { type: 'array', items: { type: 'string' } },
      },
      required: ['asks'],
    },
  },
};

function withTimeout(promise, ms) {
  let timer;
  return Promise.race([promise, new Promise((_, reject) => { timer = setTimeout(() => reject(new Error(`model timed out after ${ms} ms`)), ms); })]).finally(() => clearTimeout(timer));
}

function parseArgs(args) {
  if (!args) return null;
  if (typeof args === 'object') return args;
  try {
    return JSON.parse(args);
  } catch {
    return null;
  }
}

function contentText(content) {
  if (typeof content === 'string') return content;
  if (Array.isArray(content)) return content.map((p) => p?.text || '').join('');
  return '';
}

/** The model's split of a request, or null. Cached by request hash. */
export async function modelSplit({ hash, summary, text, timeoutMs = 45000, cache = true }) {
  const cacheKey = `split:${SPLIT_VERSION}:${hash}`;
  const cached = cache ? await kvs.get(cacheKey).catch(() => null) : null;
  if (cached) return cached;
  const started = Date.now();
  const res = await withTimeout(chat({
    model: MODEL,
    max_completion_tokens: 2000,
    temperature: 0,
    messages: [
      { role: 'system', content: SYSTEM },
      { role: 'user', content: `Request title: ${summary || '(none)'}\n\nRequest text:\n${text}` },
    ],
    tools: [TOOL],
    tool_choice: { type: 'function', function: { name: 'record_asks' } },
  }), timeoutMs);
  const msg = res?.choices?.[0]?.message;
  let out = parseArgs(msg?.tool_calls?.[0]?.function?.arguments);
  if (!out) {
    const raw = contentText(msg?.content);
    const json = raw.match(/\{[\s\S]*\}/);
    out = json ? parseArgs(json[0]) : null;
  }
  if (!out || !Array.isArray(out.asks)) {
    console.warn('records-desk: model split unusable', JSON.stringify({ ms: Date.now() - started, finish: res?.choices?.[0]?.finish_reason }));
    return null;
  }
  const result = {
    asks: out.asks.slice(0, 30),
    context: typeof out.context === 'string' ? out.context.slice(0, 400) : '',
    instructions: Array.isArray(out.instructions) ? out.instructions.slice(0, 5).map(String) : [],
    model: MODEL,
    ms: Date.now() - started,
    usage: res?.usage || null,
  };
  console.log('records-desk: model split', JSON.stringify({ asks: result.asks.length, ms: result.ms, usage: result.usage }));
  if (cache) await kvs.set(cacheKey, result, { ttl: { value: 30, unit: 'DAYS' } }).catch(() => {});
  return result;
}

// ---- Checking published matches -----------------------------------------------------------------------------------
// The matcher proposes "already published" when a source has the ask's words. Words are not the same as the
// detail asked for: daily violations per camera do not answer "tickets by speed band". The model reads each pairing
// and the app applies its answer only in the careful direction (match.js applyChecks).

const CHECK_SYSTEM = `A records office points requesters to records it has already published instead of searching for them. Before it does, you check each suggested pairing of a requested item with a published source.
You get the sources, the items, and the pairs to check. For each pair, compare what the item asks for with what the source contains, judging only from the source's description and fields:
- answers: the source has these records at the detail asked for. A finer breakdown answers a coarser one (daily counts per camera can be added up by month). A different file format does not matter.
- partly: the source has some of it but lacks something the item asks for: a breakdown (for example by speed band or by payment method), a field, or one of several programs or kinds of record the item names.
- no: the source does not have these records. A source about a different program, place or kind of record than the one the item is about does not answer it, even when its fields look alike (a parking ticket dataset for an item about speeding tickets).
Ignore the time period: the office checks dates separately.
missing: for partly or no, a short noun phrase of at most 10 words naming what the source lacks, for example "fine amounts or payment status" or "a split by speed band". Empty for answers.
Judge each pair on its own. Do not assume fields or details that the description does not state.`;

const CHECK_TOOL = {
  type: 'function',
  function: {
    name: 'record_checks',
    description: 'Record the verdict for every pair.',
    parameters: {
      type: 'object',
      properties: {
        checks: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              pair: { type: 'string', description: 'The pair as given, for example "A2-S1".' },
              verdict: { type: 'string', enum: ['answers', 'partly', 'no'] },
              missing: { type: 'string' },
            },
            required: ['pair', 'verdict', 'missing'],
          },
        },
      },
      required: ['checks'],
    },
  },
};

const clip = (s, n) => {
  const t = String(s || '').replace(/\s+/g, ' ').trim();
  return t.length <= n ? t : `${t.slice(0, n - 1)}…`;
};

function sourceText(src) {
  const cols = (src.columns || []).map((c) => (typeof c === 'string' ? c : `${c.name}${c.description ? ` (${clip(c.description, 80)})` : ''}`));
  return [`Title: ${src.title}`, `Description: ${clip(src.description, 700)}`, cols.length ? `Fields: ${cols.slice(0, 30).join('; ')}` : null].filter(Boolean).join('\n');
}

/**
 * The model's reading of published matches.
 * @param pairs [{ key, askId, text, quote, source }] from prepareRequest's `pending`, with the source looked up
 * @returns { [key]: { verdict, note } } for the pairs it could read (cached ones included), or null if it failed
 */
export async function modelCheck({ pairs, context = '', timeoutMs = 45000 }) {
  if (!pairs?.length) return {};
  const out = {};
  const cacheKeyOf = (p) => `check:v3:${hashText(`${p.text}\n${p.quote || ''}`)}:${hashText(p.source.id)}:${hashText(sourceText(p.source))}`;
  const todo = [];
  for (const p of pairs.slice(0, 14)) {
    const hit = await kvs.get(cacheKeyOf(p)).catch(() => null);
    if (hit) out[p.key] = { ...hit, note: hit.note ? gapSentence(hit.note) : '' }; // cached wording follows today's rules
    else todo.push(p);
  }
  if (!todo.length) return out;
  // Each item and each source is written once; pairs refer to them ("A2-S1"), so a long letter stays short and clear.
  const items = [...new Map(todo.map((p) => [p.askId, p])).values()];
  const sources = [...new Map(todo.map((p) => [p.source.id, p.source])).values()];
  const aId = new Map(items.map((p, i) => [p.askId, `A${i + 1}`]));
  const sId = new Map(sources.map((src, i) => [src.id, `S${i + 1}`]));
  const byPair = new Map(todo.map((p) => [`${aId.get(p.askId)}-${sId.get(p.source.id)}`, p]));
  const text = [
    context ? `Background to the request: ${clip(context, 300)}` : null,
    'Sources:',
    ...sources.map((src) => `${sId.get(src.id)}\n${sourceText(src)}`),
    'Items:',
    ...items.map((p) => `${aId.get(p.askId)}: ${clip(p.text, 300)}${p.quote && p.quote !== p.text ? `\n   Requester's words: "${clip(p.quote, 300)}"` : ''}`),
    `Pairs to check: ${[...byPair.keys()].join(', ')}`,
  ].filter(Boolean).join('\n\n');
  const started = Date.now();
  const res = await withTimeout(chat({
    model: MODEL,
    max_completion_tokens: 1200,
    temperature: 0,
    messages: [
      { role: 'system', content: CHECK_SYSTEM },
      { role: 'user', content: text },
    ],
    tools: [CHECK_TOOL],
    tool_choice: { type: 'function', function: { name: 'record_checks' } },
  }), timeoutMs);
  const msg = res?.choices?.[0]?.message;
  let parsed = parseArgs(msg?.tool_calls?.[0]?.function?.arguments);
  if (!parsed) {
    const json = contentText(msg?.content).match(/\{[\s\S]*\}/);
    parsed = json ? parseArgs(json[0]) : null;
  }
  if (!Array.isArray(parsed?.checks)) {
    console.warn('records-desk: model check unusable', JSON.stringify({ ms: Date.now() - started }));
    return Object.keys(out).length ? out : null;
  }
  const seen = [];
  for (const c of parsed.checks) {
    const p = byPair.get(String(c?.pair || '').trim().toUpperCase().replace(/\s+/g, ''));
    if (!p || !['answers', 'partly', 'no'].includes(c.verdict)) continue;
    const v = { verdict: c.verdict, note: c.verdict === 'answers' ? '' : gapSentence(c.missing) };
    out[p.key] = v;
    seen.push(`${c.pair}:${c.verdict}`);
    await kvs.set(cacheKeyOf(p), v, { ttl: { value: 30, unit: 'DAYS' } }).catch(() => {});
  }
  console.log('records-desk: model check', JSON.stringify({ pairs: todo.length, items: items.length, sources: sources.length, verdicts: seen, ms: Date.now() - started, usage: res?.usage || null }));
  return out;
}

// ---- Reading a requester's answer -----------------------------------------------------------------------------------
// When a requester answers a clarification question, rewrite each item the answer clarifies, so the clerk reviews a
// searchable item instead of retyping it. Only the requester's own details are used; the clerk can still edit.

const CLARIFY_SYSTEM = `A records office asked a requester to clarify items of a public-records request. Read the requester's reply and, for each item, decide whether the reply clarifies it.
- answered: true if the reply gives what the question asked for (for example a period, whose messages, a subject, or which records), even in part; false if the reply does not address this item.
- ask: when answered, the item restated with the details from the reply, so it can be searched, in plain words, at most 30 words. Use only details from the request and the reply; never invent names, dates or places.
- label: when answered, a short title of at most 8 words, sentence case.
Do not comment on the requester or their reasons.`;

const CLARIFY_TOOL = {
  type: 'function',
  function: {
    name: 'record_clarified_items',
    description: 'Record each item after the reply.',
    parameters: {
      type: 'object',
      properties: {
        items: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              item: { type: 'string', description: 'The item as given, for example "I1".' },
              answered: { type: 'boolean' },
              ask: { type: 'string' },
              label: { type: 'string' },
            },
            required: ['item', 'answered'],
          },
        },
      },
      required: ['items'],
    },
  },
};

/**
 * @param asks  the items waiting for clarification [{ id, text, quote, question }]
 * @param reply the requester's reply, as text
 * @returns { [askId]: { answered, ask, label } } or null
 */
export async function modelClarify({ asks, reply, timeoutMs = 45000 }) {
  if (!asks?.length || !String(reply || '').trim()) return null;
  const started = Date.now();
  const text = [
    ...asks.map((a, i) => [`Item I${i + 1}`, `Requester's original words: "${clip(a.quote || a.text, 400)}"`, `As we read it: ${clip(a.text, 300)}`, `Our question: ${clip(a.question || 'Could you tell us more about the records you need?', 400)}`].join('\n')),
    `Requester's reply:\n${clip(reply, 1500)}`,
  ].join('\n\n');
  const res = await withTimeout(chat({
    model: MODEL,
    max_completion_tokens: 800,
    temperature: 0,
    messages: [
      { role: 'system', content: CLARIFY_SYSTEM },
      { role: 'user', content: text },
    ],
    tools: [CLARIFY_TOOL],
    tool_choice: { type: 'function', function: { name: 'record_clarified_items' } },
  }), timeoutMs);
  const msg = res?.choices?.[0]?.message;
  let parsed = parseArgs(msg?.tool_calls?.[0]?.function?.arguments);
  if (!parsed) {
    const json = contentText(msg?.content).match(/\{[\s\S]*\}/);
    parsed = json ? parseArgs(json[0]) : null;
  }
  if (!Array.isArray(parsed?.items)) {
    console.warn('records-desk: model clarify unusable', JSON.stringify({ ms: Date.now() - started }));
    return null;
  }
  const out = {};
  for (const r of parsed.items) {
    const i = Number(String(r?.item || '').replace(/^I/i, '')) - 1;
    const a = asks[i];
    if (!a) continue;
    out[a.id] = {
      answered: r.answered === true && Boolean(String(r.ask || '').trim()),
      ask: clip(r.ask, 400),
      label: r.label ? clip(r.label, 80) : null,
    };
  }
  console.log('records-desk: model clarify', JSON.stringify({ items: asks.length, answered: Object.values(out).filter((x) => x.answered).length, ms: Date.now() - started, usage: res?.usage || null }));
  return out;
}
