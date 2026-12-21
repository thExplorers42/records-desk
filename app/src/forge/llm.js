// Model help (Forge LLM, Claude Haiku): split a letter into asks that stand alone, label them, and draft a
// clarification question for asks that are too broad. Every quote is checked against the letter before use
// (prepare.js), and the app falls back to its own splitter when the model is off, slow or wrong.

import { chat } from '@forge/llm';
import { kvs } from '@forge/kvs';

export const MODEL = 'claude-haiku-5-5';

const SYSTEM = `You read public-records requests (FOIA and similar laws) for a records office and list what is being asked for.
A request can bundle several asks. Follow these rules:
- One ask per distinct set of records. Sub-points that only list the fields wanted for one record set belong to that ask.
- quote: copy the words of the request that make the ask exactly as written (same spelling and punctuation), 4 to 60 words. Never paraphrase in quote.
- ask: restate the ask so it can be understood alone, in plain words, at most 25 words. If it refers back ("the same data for speed cameras"), carry over what it refers to.
- label: a short title, at most 8 words, sentence case.
- scope: "broad" only when the ask cannot be searched as written: it has no time period AND no specific kind of record, or it asks for all messages without saying whose or about what. Otherwise "specific".
- For broad asks only: missing lists what is missing, and question is one short, polite, specific question that would make the ask searchable. Address the requester as "you".
- context: one sentence of background that applies to every ask, or an empty string.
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
export async function modelSplit({ hash, summary, text, timeoutMs = 45000 }) {
  const cacheKey = `split:${hash}`;
  const cached = await kvs.get(cacheKey).catch(() => null);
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
  await kvs.set(cacheKey, result, { ttl: { value: 30, unit: 'DAYS' } }).catch(() => {});
  return result;
}
