// Matching an ask against (1) published sources and (2) the asks of other open requests.
// Deterministic and explainable: every verdict carries reasons a clerk can read and check.

import { fingerprint, terms, tokens, titlePhrases } from './text.js';
import { vectorize, compare, sharedTerms, anchorConflicts, anchorAgreements } from './similarity.js';
import { BACKGROUND_DOCS, BACKGROUND_DF } from './idf-background.js';
import { coverageOf, askPeriod, checkCoverage } from './coverage.js';

let IDF = null;

/** IDF learned from 357,232 real request texts; unseen terms are treated as rare (bigrams bounded by their words). */
export function backgroundIdf() {
  if (IDF) return IDF;
  const df = new Map();
  const parts = BACKGROUND_DF.split(' ');
  for (let i = 0; i + 1 < parts.length; i += 2) df.set(parts[i], Number(parts[i + 1]));
  const n = BACKGROUND_DOCS;
  const idfOf = (d) => Math.log((n + 1) / (d + 1)) + 1;
  const defaultIdf = idfOf(0);
  const cache = new Map();
  IDF = {
    defaultIdf,
    get(term) {
      if (cache.has(term)) return cache.get(term);
      let v;
      if (df.has(term)) v = idfOf(df.get(term));
      else if (term.includes('_')) {
        const [a, b] = term.split('_');
        const wa = df.has(a) ? idfOf(df.get(a)) : defaultIdf;
        const wb = df.has(b) ? idfOf(df.get(b)) : defaultIdf;
        v = Math.min(defaultIdf, Math.max(wa, wb) + 1);
      } else v = defaultIdf;
      if (cache.size > 20000) cache.clear();
      cache.set(term, v);
      return v;
    },
  };
  return IDF;
}

// Records-language equivalents used only when checking whether a published source contains an ask's words.
const EQUIVALENT = {
  ticket: ['violation', 'citation'],
  violation: ['ticket', 'citation'],
  citation: ['ticket', 'violation'],
  location: ['address'],
  address: ['location'],
  spreadsheet: ['data', 'dataset'],
  dataset: ['data'],
  data: ['dataset'],
  footage: ['video', 'recording'],
  video: ['footage', 'recording'],
  recording: ['video', 'footage'],
};

// Dates and times in a title are checked as anchors (released pages) or coverage, not as title words.
const DATE_WORDS = new Set(['jan', 'january', 'feb', 'february', 'mar', 'march', 'apr', 'april', 'may', 'jun', 'june', 'jul', 'july', 'aug', 'august', 'sep', 'sept', 'september', 'oct', 'october', 'nov', 'november', 'dec', 'december', 'am', 'pm']);

/** Index a published source (reading-room page or dataset) for matching. */
export function indexSource(src) {
  const columns = (src.columns || []).map((c) => (typeof c === 'string' ? c : c.name)).join(' ');
  const body = `${src.title} ${src.description || ''} ${columns} ${(src.tags || []).join(' ')}`;
  const termSet = new Set(terms(body));
  const titleSet = new Set(terms(src.title));
  // The record type is the last content word of the title's first part: "Red Light Camera Violations" → violation;
  // "Red light camera video, Fullerton and Narragansett, 16 Sep 2019" → video.
  const core = String(src.title).replace(/\(.*?\)/g, ' ').replace(/\s+-\s+.*$/, ' ').split(',')[0];
  const head = tokens(core).filter((t) => !/^\d+$/.test(t)).pop() || null;
  return {
    ...src,
    termSet,
    titleSet,
    head,
    coverage: coverageOf(src.title, src.description),
    // A page of released records is about one incident or place; its anchors are checked against each ask.
    fp: src.kind === 'page' ? fingerprint(`${src.title} ${src.description || ''}`) : null,
  };
}

function has(set, t) {
  if (set.has(t)) return true;
  if (t.includes('_')) {
    const [a, b] = t.split('_');
    for (const x of [a, ...(EQUIVALENT[a] || [])]) for (const y of [b, ...(EQUIVALENT[b] || [])]) if (set.has(`${x}_${y}`)) return true;
    return false;
  }
  return (EQUIVALENT[t] || []).some((x) => set.has(x));
}

/** Share of the ask's weight (unigrams and bigrams separately) found in a set of terms. */
function containment(vec, set) {
  let uni = 0; let uniTot = 0; let bi = 0; let biTot = 0;
  for (const [t, w] of vec) {
    const w2 = w * w;
    if (t.includes('_')) { biTot += w2; if (has(set, t)) bi += w2; } else { uniTot += w2; if (has(set, t)) uni += w2; }
  }
  return { uni: uniTot ? uni / uniTot : 0, bi: biTot ? bi / biTot : 0 };
}

function titleRecall(titleSet, askSet) {
  const idf = backgroundIdf();
  let got = 0; let tot = 0;
  for (const t of titleSet) {
    if (t.includes('_') || /\d/.test(t) || DATE_WORDS.has(t)) continue;
    const w = idf.get(t);
    tot += w;
    if (askSet.has(t) || (EQUIVALENT[t] || []).some((x) => askSet.has(x))) got += w;
  }
  return tot ? got / tot : 0;
}

/**
 * Published sources that may already answer an ask, best first.
 * verdict: 'published' (likely answers it), 'partly' (answers part; coverage or scope gap), 'related'.
 */
export function matchPublished(askText, sources, { todayYear = new Date().getUTCFullYear(), limit = 3, periodText = null } = {}) {
  const idf = backgroundIdf();
  // Numbers (years, statute sections) say when or under which law, not what; coverage handles years.
  const askTerms = terms(askText).filter((t) => !/\d/.test(t));
  if (askTerms.length === 0) return [];
  const askSet = new Set(askTerms);
  const vec = vectorize(askTerms, idf);
  // The period can come from the requester's own words when a restatement drops it ("since camera's installation").
  const period = askPeriod(askText, todayYear) || (periodText ? askPeriod(periodText, todayYear) : null);
  // The requester's own words keep details a restatement may drop ("between 3 am - 3:30 am").
  const askFp = fingerprint(periodText ? `${askText}\n${periodText}` : askText);
  const out = [];
  for (const raw of sources) {
    const src = raw.termSet ? raw : indexSource(raw);
    const all = containment(vec, src.termSet);
    const title = containment(vec, src.titleSet);
    const recall = titleRecall(src.titleSet, askSet);
    const score = 0.45 * all.uni + 0.15 * all.bi + 0.15 * title.uni + 0.25 * recall;
    if (score < 0.3) continue;
    const cov = checkCoverage(src.coverage, period);
    // Conservative without a model: "published" needs the source's own title words in the ask and most of the
    // ask's words in the source. A model check (llm.js) can confirm or downgrade.
    let verdict = 'related';
    const headOk = !src.head || askSet.has(src.head) || (EQUIVALENT[src.head] || []).some((x) => askSet.has(x));
    if (headOk && recall >= 0.8 && score >= 0.6) verdict = 'published';
    else if (headOk && recall >= 0.8 && score >= 0.45) verdict = 'partly';
    if (verdict === 'published' && cov.covers === 'partly') verdict = 'partly';
    if (cov.covers === 'no') verdict = 'related';
    // Released footage of one corner at 4:00–4:30 am does not answer an ask for 3:00–3:30 am.
    const conflicts = src.fp ? anchorConflicts(askFp, src.fp, { years: false }) : [];
    if (conflicts.length) verdict = 'related';
    // ...and when the place, date and time agree, the clerk sees that first ("Same intersection", "Same time").
    const agreed = src.fp && !conflicts.length ? anchorAgreements(askFp, src.fp) : [];
    // Street names already given as "Same intersection: …" are not repeated as words in common.
    const placeWords = new Set(agreed.filter((r) => r.kind === 'address').flatMap((r) => tokens(r.text.replace(/^[^:]*:/, ''))));
    const words = titlePhrases(src.title, (t) => !placeWords.has(t) && (askSet.has(t) || (EQUIVALENT[t] || []).some((x) => askSet.has(x))));
    const reasons = [...conflicts, ...agreed];
    if (words.length) reasons.push({ kind: 'wording', text: `Words in common with its title: ${words.join(', ')}` });
    const cols = (src.columns || []).map((c) => (typeof c === 'string' ? c : c.name)).filter((c) => {
      const ct = terms(c).filter((t) => !t.includes('_'));
      return ct.length > 0 && ct.every((t) => askSet.has(t) || (EQUIVALENT[t] || []).some((x) => askSet.has(x)));
    });
    if (cols.length) reasons.push({ kind: 'columns', text: `Has the fields asked for: ${cols.slice(0, 4).join(', ')}` });
    // "Same date: 16 Sep 2019" already says the period is covered; "It covers 2019 only." would repeat it.
    const dated = agreed.some((r) => r.kind === 'date');
    if (cov.note) { if (!(dated && cov.covers === 'yes')) reasons.push({ kind: cov.covers === 'yes' ? 'coverage' : 'conflict', text: cov.note }); }
    else if (period && period.from != null && verdict !== 'related') {
      reasons.push({ kind: 'check', text: `The source does not state its period; check it covers ${period.from}${period.to && period.to !== period.from ? `–${period.to}` : ''}.` });
    }
    out.push({ source: { id: src.id, title: src.title, url: src.url, kind: src.kind || 'dataset', publisher: src.publisher }, verdict, score: Math.round(score * 100) / 100, reasons, coverage: cov.covers });
  }
  out.sort((a, b) => rank(b) - rank(a));
  return out.slice(0, limit);
}

function rank(m) {
  return m.score + (m.verdict === 'published' ? 1 : m.verdict === 'partly' ? 0.5 : 0);
}

export const checkKey = (askKey, sourceId) => `${askKey}|${sourceId}`;

/**
 * Apply a model's reading of published matches (llm.js modelCheck). The check can only make a verdict more careful:
 * "partly" turns a published match into a partial one, "no" turns any match into a related one, "answers" keeps it.
 * Matches the model has not read yet are added to `pending`.
 * @param checks   { [checkKey]: { verdict: 'answers'|'partly'|'no', note } }
 */
export function applyChecks(matches, askKey, checks = null, pending = null, ask = {}, { perAsk = 2 } = {}) {
  let asked = 0;
  const out = matches.map((m) => {
    if (m.verdict === 'related') return m;
    const key = checkKey(askKey, m.source.id);
    const c = checks?.[key];
    if (!c) {
      // The best two candidates per ask; if both are downgraded, the next one is checked in a second round.
      if (pending && asked < perAsk && !pending.some((p) => p.key === key)) pending.push({ key, askId: askKey, sourceId: m.source.id, text: ask.text, quote: ask.quote });
      asked += 1;
      return m;
    }
    if (c.verdict === 'answers') return { ...m, checked: 'answers', reasons: c.note ? [...m.reasons, { kind: 'checked', text: c.note }] : m.reasons };
    const verdict = c.verdict === 'no' ? 'related' : (m.verdict === 'published' ? 'partly' : m.verdict);
    return { ...m, verdict, checked: c.verdict, reasons: [{ kind: 'conflict', text: c.note || 'It does not have everything asked for.' }, ...m.reasons] };
  });
  return out.sort((a, b) => rank(b) - rank(a));
}

/**
 * The text an ask is compared on: its standalone wording plus the requester's own words. A restatement can drop
 * an anchor ("Narragansett & Fullerton" becomes "Narragansett and Fullerton"); the quote keeps it.
 */
export function askMatchText(ask) {
  const text = String(ask.text || '');
  const quote = String(ask.quote || '');
  if (!quote || text.includes(quote)) return text;
  return `${text}\n${quote}`;
}

/** Fingerprint + vector for an ask, ready for comparison with other asks. */
export function indexAsk(ask) {
  const fp = fingerprint(askMatchText(ask));
  return { ...ask, fp, vec: vectorize(fp.terms, backgroundIdf()) };
}

/**
 * Other asks that ask for the same or related records.
 * @param ask         { text, ... } or an indexed ask
 * @param candidates  [{ issueKey, n, text, ... }] asks of other open requests
 */
export function matchAsks(ask, candidates, { limit = 5 } = {}) {
  const a = ask.vec ? ask : indexAsk(ask);
  const out = [];
  for (const c of candidates) {
    const b = c.vec ? c : indexAsk(c);
    const r = compare(a.fp, b.fp, a.vec, b.vec);
    if (r.verdict === 'different') continue;
    out.push({ issueKey: c.issueKey, n: c.n, askId: c.id, text: c.text, verdict: r.verdict, score: r.score, reasons: r.reasons });
  }
  out.sort((x, y) => (y.verdict === 'same') - (x.verdict === 'same') || y.score - x.score);
  return out.slice(0, limit);
}

export { sharedTerms };
