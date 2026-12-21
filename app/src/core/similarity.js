// Deterministic, explainable similarity between records requests.
// The score is TF-IDF cosine over unigram+bigram terms, gated by "anchors": addresses, reference numbers
// and years. Anchors matter more than wording: two requests with identical boilerplate about different
// addresses ask for different records, and must not be merged.

import { tokens } from './text.js';

/** Smoothed inverse document frequency over a corpus of term arrays. */
export function buildIdf(corpus) {
  const df = new Map();
  for (const doc of corpus) {
    for (const t of new Set(doc)) df.set(t, (df.get(t) || 0) + 1);
  }
  const n = corpus.length;
  const idf = new Map();
  for (const [t, d] of df) idf.set(t, Math.log((n + 1) / (d + 1)) + 1);
  idf.defaultIdf = Math.log(n + 1) + 1; // unseen terms are maximally specific
  return idf;
}

/** Sublinear TF-IDF vector, L2-normalised, as a Map term -> weight. */
export function vectorize(termList, idf) {
  const tf = new Map();
  for (const t of termList) tf.set(t, (tf.get(t) || 0) + 1);
  const v = new Map();
  let norm = 0;
  for (const [t, c] of tf) {
    const w = (1 + Math.log(c)) * (idf.get(t) ?? idf.defaultIdf ?? 1);
    v.set(t, w);
    norm += w * w;
  }
  norm = Math.sqrt(norm) || 1;
  for (const [t, w] of v) v.set(t, w / norm);
  return v;
}

/** The share of a's weight (a is L2-normalised) on terms b also has. */
function covered(a, b) {
  let s = 0;
  for (const [t, w] of a) if (b.has(t)) s += w * w;
  return s;
}

export function cosine(a, b) {
  const [small, large] = a.size <= b.size ? [a, b] : [b, a];
  let s = 0;
  for (const [t, w] of small) {
    const o = large.get(t);
    if (o) s += w * o;
  }
  return s;
}

/**
 * The wording two texts share, as phrases in the first text's order: "red light camera violation" rather than
 * "camera, light camera, red light, camera violation". A phrase grows only while each adjacent pair is shared too.
 * @param seq  the first text's tokens in order, as { t, i } with i the word's place in the text (or plain tokens)
 * @param a,b  the two vectors (term -> weight)
 */
export function sharedPhrases(seq, a, b, k = 3, skip = new Set()) {
  const shared = (t) => !/\d/.test(t) && !skip.has(t) && a.has(t) && b.has(t);
  const weight = (t) => (a.get(t) || 0) * (b.get(t) || 0);
  const runs = [];
  let cur = [];
  let last = null;
  const end = () => { if (cur.length) runs.push(cur); cur = []; };
  seq.forEach((x, n) => {
    const { t, i } = typeof x === 'string' ? { t: x, i: n } : x;
    if (!shared(t)) { end(); last = null; return; }
    if (cur.length && last != null && i === last + 1 && shared(`${cur[cur.length - 1]}_${t}`)) cur.push(t);
    else { end(); cur = [t]; }
    last = i;
  });
  end();
  const scored = new Map();
  for (const run of runs) {
    let w = run.reduce((s, t) => s + weight(t), 0);
    for (let i = 0; i + 1 < run.length; i += 1) w += weight(`${run[i]}_${run[i + 1]}`);
    const key = run.join(' ');
    scored.set(key, Math.max(scored.get(key) || 0, w));
  }
  // A phrase inside a longer one adds nothing ("camera" beside "red light camera").
  const keys = [...scored.keys()];
  return [...scored.entries()]
    .filter(([p]) => !keys.some((q) => q !== p && ` ${q} `.includes(` ${p} `)))
    .sort((x, y) => y[1] - x[1])
    .slice(0, k)
    .map(([p]) => p);
}

/** The shared terms that contribute most to the cosine, for the explanation shown to the clerk. */
export function sharedTerms(a, b, k = 5) {
  const out = [];
  for (const [t, w] of a) {
    if (/\d/.test(t)) continue; // numbers are shown as anchors (addresses, years), not as wording
    const o = b.get(t);
    if (o) out.push([t, w * o]);
  }
  out.sort((x, y) => y[1] - x[1]);
  // Prefer bigrams; drop a unigram when a bigram containing it is already listed.
  const picked = [];
  for (const [t] of out) {
    const words = t.split('_');
    if (words.length === 1 && picked.some((p) => p.split('_').includes(t))) continue;
    picked.push(t);
    if (picked.length >= k) break;
  }
  return picked.map((t) => t.replace(/_/g, ' '));
}

function intersect(a = [], b = []) {
  const sb = new Set(b);
  return a.filter((x) => sb.has(x));
}

function yearSpan(years) {
  if (!years || years.length === 0) return null;
  return [years[0], years[years.length - 1]];
}

function fmtTime(min) {
  const m = ((min % 1440) + 1440) % 1440;
  const h = Math.floor(m / 60);
  const mm = String(m % 60).padStart(2, '0');
  const suffix = h < 12 ? 'am' : 'pm';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${mm} ${suffix}`;
}

function fmtWindow([a, b]) {
  if (a === b) return fmtTime(a);
  const [x, y] = [fmtTime(a), fmtTime(b)];
  // "4:00–4:30 am", not "4:00 am–4:30 am", when both ends are in the same half of the day.
  return x.slice(-2) === y.slice(-2) ? `${x.slice(0, -3)}–${y}` : `${x}–${y}`;
}

const MONTH_WORDS = ['jan', 'january', 'feb', 'february', 'mar', 'march', 'apr', 'april', 'may', 'jun', 'june', 'jul', 'july', 'aug', 'august', 'sep', 'sept', 'september', 'oct', 'october', 'nov', 'november', 'dec', 'december'];
const SMALL = new Set(['and', 'of', 'the', 'at', 'on']);
/** "fullerton & narragansett" → "Fullerton & Narragansett"; "1830 n besly ct" → "1830 N Besly Ct". */
function placeName(s) {
  return String(s).split(' ').map((w, i) => (i > 0 && SMALL.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1))).join(' ');
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** "2019-09-16" → "16 Sep 2019". */
function day(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso));
  return m ? `${Number(m[3])} ${MONTHS[Number(m[2]) - 1]} ${m[1]}` : String(iso);
}

function windowsOverlap(a = [], b = [], tolerance = 10) {
  return a.some(([s1, e1]) => b.some(([s2, e2]) => s1 <= e2 + tolerance && s2 <= e1 + tolerance));
}

/** Places, references, dates and times of two fingerprints, and what conflicts between them. */
function anchors(a, b) {
  const A = { addresses: [], intersections: [], references: [], years: [], dates: [], times: [], ...a };
  const B = { addresses: [], intersections: [], references: [], years: [], dates: [], times: [], ...b };
  const sharedAddr = intersect(A.addresses, B.addresses);
  const sharedInter = intersect(A.intersections, B.intersections);
  const sharedRef = intersect(A.references, B.references);
  const sharedDates = intersect(A.dates, B.dates);
  const place = sharedAddr.length > 0 || sharedInter.length > 0;
  const anchorMatch = place || sharedRef.length > 0;
  const addrConflict = A.addresses.length > 0 && B.addresses.length > 0 && sharedAddr.length === 0 && sharedInter.length === 0;
  const interConflict = A.intersections.length > 0 && B.intersections.length > 0 && sharedInter.length === 0 && sharedAddr.length === 0;
  const refConflict = A.references.length > 0 && B.references.length > 0 && sharedRef.length === 0 && !place;
  const ya = yearSpan(A.years);
  const yb = yearSpan(B.years);
  const yearConflict = Boolean(ya && yb && (ya[1] < yb[0] || yb[1] < ya[0]));
  // Incident-style requests name one or two dates; different dates mean different records.
  const incident = (x) => x.dates.length > 0 && x.dates.length <= 2;
  const dateConflict = incident(A) && incident(B) && sharedDates.length === 0 && !yearConflict;
  const timeConflict = A.times.length > 0 && B.times.length > 0 && !windowsOverlap(A.times, B.times);
  const conflicts = [];
  if (addrConflict) conflicts.push({ kind: 'conflict', text: `Different addresses: ${placeName(A.addresses[0])} / ${placeName(B.addresses[0])}` });
  if (interConflict) conflicts.push({ kind: 'conflict', text: `Different intersections: ${placeName(A.intersections[0])} / ${placeName(B.intersections[0])}` });
  if (refConflict) conflicts.push({ kind: 'conflict', text: `Different references: ${A.references[0]} / ${B.references[0]}` });
  if (yearConflict) conflicts.push({ kind: 'conflict', key: 'year', text: `Different years: ${ya.join('–')} / ${yb.join('–')}` });
  if (dateConflict) conflicts.push({ kind: 'conflict', text: `Different dates: ${A.dates.map(day).join(', ')} / ${B.dates.map(day).join(', ')}` });
  if (timeConflict) conflicts.push({ kind: 'conflict', text: `Different times: ${fmtWindow(A.times[0])} / ${fmtWindow(B.times[0])}` });
  return { A, B, sharedAddr, sharedInter, sharedRef, sharedDates, place, anchorMatch, incident, timeConflict, placeConflict: addrConflict || interConflict, conflicts };
}

/**
 * What makes records described by `b` (for example a page of released records) different from what `a` asks
 * for: another address or intersection, reference, date or time. Years are optional, as a source's coverage
 * period is checked separately.
 */
export function anchorConflicts(a, b, { years = true } = {}) {
  return anchors(a, b).conflicts.filter((r) => years || r.key !== 'year').map(({ kind, text }) => ({ kind, text }));
}

/** What two descriptions name in common that points to the same records: a place, a reference, a date, a time. */
function agreements(x) {
  const { A, B, sharedAddr, sharedInter, sharedRef, sharedDates, incident } = x;
  const out = [];
  if (sharedAddr.length) out.push({ kind: 'address', text: `Same address: ${sharedAddr.map(placeName).join(', ')}` });
  if (sharedInter.length) out.push({ kind: 'address', text: `Same intersection: ${sharedInter.map(placeName).join(', ')}` });
  if (sharedRef.length) out.push({ kind: 'reference', text: `Same reference: ${sharedRef.join(', ')}` });
  if (sharedDates.length && (incident(A) || incident(B))) out.push({ kind: 'date', text: `Same date: ${sharedDates.map(day).join(', ')}` });
  if (A.times.length && B.times.length && !x.timeConflict) {
    const [wa, wb] = [fmtWindow(A.times[0]), fmtWindow(B.times[0])];
    out.push({ kind: 'time', text: wa === wb ? `Same time: ${wa}` : `Overlapping times: ${wa} / ${wb}` });
  }
  return out;
}

/**
 * A title that says which records: the item's short label plus the place, date and time its text names.
 * ("Red light camera video footage", fingerprint of "… at Narragansett and Fullerton on September 16, 2019, 4:00 to
 * 4:30 am") → "Red light camera video footage, Fullerton & Narragansett, 16 Sep 2019, 4:00–4:30 am".
 */
export function anchorTitle(label, fp = {}) {
  const parts = [String(label || '').trim()];
  const has = (x) => parts[0].toLowerCase().includes(String(x).toLowerCase());
  const place = (fp.intersections || [])[0] || ((fp.addresses || []).length === 1 ? fp.addresses[0] : null);
  if (place && !String(place).split(/\s*&\s*|\s+/).every((w) => !w || has(w))) parts.push(placeName(place));
  const dates = fp.dates || [];
  if (dates.length >= 1 && dates.length <= 2) parts.push(dates.map(day).join(' and '));
  if ((fp.times || []).length) parts.push(fmtWindow(fp.times[0]));
  return parts.filter(Boolean).join(', ');
}

/** The place, reference, date and time that `a` and `b` (for example a page of released records) both name. */
export function anchorAgreements(a, b) {
  return agreements(anchors(a, b));
}

/**
 * Compare two fingerprints (from text.fingerprint) that were vectorised against the same IDF.
 * Returns a verdict the matcher can act on and reasons a clerk can read.
 *  - 'same'      : very likely the same records; safe to propose working them together
 *  - 'related'   : overlapping topic or place; worth showing, not worth merging
 *  - 'different' : not the same records
 * Anchors decide before wording does: a different address, intersection, reference, year, date or time window
 * means different records, however similar the text.
 */
export function compare(a, b, va, vb, thresholds = {}) {
  const t = { anchored: 0.25, unanchored: 0.55, related: 0.35, cover: 0.5, ...thresholds };
  const text = cosine(va, vb);
  // Without a shared place or reference, "same" also needs each request's own words to be mostly in the other:
  // "revenue from speed camera tickets" shares "speed camera location" with "locations of speed cameras", but
  // its revenue and dollar amounts are not asked for there.
  const cover = Math.min(covered(va, vb), covered(vb, va));
  const reasons = [];
  const x = anchors(a, b);
  const { A, B, sharedAddr, sharedInter, sharedRef, sharedDates, place, anchorMatch, incident } = x;

  reasons.push(...agreements(x));
  const seq = A.seq || (A.terms || []).filter((w) => !w.includes('_'));
  // Words already said by a place or date reason ("Same intersection: Fullerton & Narragansett") are not repeated.
  const skip = new Set([...MONTH_WORDS, ...[...sharedAddr, ...sharedInter].flatMap((w) => tokens(w))]);
  const phrases = seq.length ? sharedPhrases(seq, va, vb, 3, skip) : sharedTerms(va, vb, 4);
  const spell = (p) => p.split(' ').map((w) => A.surface?.[w] || w).join(' ');
  if (phrases.length) reasons.push({ kind: 'wording', text: `Words in common: ${phrases.map(spell).join(', ')}` });
  reasons.push(...x.conflicts.map(({ kind, text }) => ({ kind, text })));

  let verdict = 'different';
  if (!x.conflicts.length) {
    if (anchorMatch && text >= t.anchored) verdict = 'same';
    else if (!anchorMatch && text >= t.unanchored && cover >= t.cover) verdict = 'same';
    else if (text >= t.related) verdict = 'related';
  } else if (!x.placeConflict && (text >= t.related || (place && text >= t.anchored))) {
    verdict = 'related';
  }
  // When the records differ, what differs comes first ("Different times: 4:00–4:30 am / 3:00–3:30 am").
  const ordered = verdict === 'same' ? reasons : [...reasons.filter((r) => r.kind === 'conflict'), ...reasons.filter((r) => r.kind !== 'conflict')];
  return { verdict, score: Math.round(text * 100) / 100, reasons: ordered, anchorMatch };
}
