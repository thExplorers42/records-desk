// Deterministic, explainable similarity between records requests.
// The score is TF-IDF cosine over unigram+bigram terms, gated by "anchors": addresses, reference numbers
// and years. Anchors matter more than wording: two requests with identical boilerplate about different
// addresses ask for different records, and must not be merged.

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

export function cosine(a, b) {
  const [small, large] = a.size <= b.size ? [a, b] : [b, a];
  let s = 0;
  for (const [t, w] of small) {
    const o = large.get(t);
    if (o) s += w * o;
  }
  return s;
}

/** The shared terms that contribute most to the cosine, for the explanation shown to the clerk. */
export function sharedTerms(a, b, k = 5) {
  const out = [];
  for (const [t, w] of a) {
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

/**
 * Compare two fingerprints (from text.fingerprint) that were vectorised against the same IDF.
 * Returns a verdict the matcher can act on and reasons a clerk can read.
 *  - 'same'      : very likely the same records; safe to propose working them together
 *  - 'related'   : overlapping topic; worth showing, not worth merging
 *  - 'different' : not the same records
 */
export function compare(a, b, va, vb, thresholds = {}) {
  const t = { anchored: 0.25, unanchored: 0.55, related: 0.35, ...thresholds };
  const text = cosine(va, vb);
  const reasons = [];
  const sharedAddr = intersect(a.addresses, b.addresses);
  const sharedRef = intersect(a.references, b.references);
  const bothHaveAddr = a.addresses.length > 0 && b.addresses.length > 0;
  const bothHaveRef = a.references.length > 0 && b.references.length > 0;
  const anchorMatch = sharedAddr.length > 0 || sharedRef.length > 0;
  const addrConflict = bothHaveAddr && sharedAddr.length === 0;
  const refConflict = bothHaveRef && sharedRef.length === 0 && sharedAddr.length === 0;
  const ya = yearSpan(a.years);
  const yb = yearSpan(b.years);
  const yearConflict = Boolean(ya && yb && (ya[1] < yb[0] || yb[1] < ya[0]));

  if (sharedAddr.length) reasons.push({ kind: 'address', text: `Same address: ${sharedAddr.join(', ')}` });
  if (sharedRef.length) reasons.push({ kind: 'reference', text: `Same reference: ${sharedRef.join(', ')}` });
  const words = sharedTerms(va, vb, 4);
  if (words.length) reasons.push({ kind: 'wording', text: `Shared wording: ${words.join(', ')}` });
  if (addrConflict) reasons.push({ kind: 'conflict', text: `Different addresses: ${a.addresses[0]} / ${b.addresses[0]}` });
  if (refConflict) reasons.push({ kind: 'conflict', text: `Different references: ${a.references[0]} / ${b.references[0]}` });
  if (yearConflict) reasons.push({ kind: 'conflict', text: `Different years: ${ya.join('–')} / ${yb.join('–')}` });

  let verdict = 'different';
  if (!addrConflict && !refConflict && !yearConflict) {
    if (anchorMatch && text >= t.anchored) verdict = 'same';
    else if (!anchorMatch && text >= t.unanchored) verdict = 'same';
    else if (text >= t.related) verdict = 'related';
  } else if (text >= t.related && !addrConflict) {
    verdict = 'related';
  }
  return { verdict, score: Math.round(text * 100) / 100, reasons, anchorMatch };
}
