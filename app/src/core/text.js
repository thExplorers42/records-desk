// Text normalisation for public-records requests.
// Pure functions, no Forge imports, so they run in unit tests and in the Forge runtime.

// Words that carry no signal in a records request. Two groups:
// 1. ordinary English function words;
// 2. records-request boilerplate ("pursuant to the Illinois Freedom of Information Act, I request copies of...").
// Boilerplate appears in almost every request, so leaving it in would make unrelated requests look alike.
const ENGLISH = `a about above after again against all also am an and any are as at be because been before being
below between both but by can could did do does doing down during each few for from further had has have having
he her here hers herself him himself his how i if in into is it its itself just me more most my myself no nor not
now of off on once only or other our ours ourselves out over own same she should so some such than that the their
theirs them themselves then there these they this those through to too under until up very was we were what when
where which while who whom why will with would you your yours yourself yourselves us via per etc may might must
shall within without upon whether either neither cannot get got`.split(/\s+/);

const BOILERPLATE = `pursuant foia freedom information act acts ilcs request requests requesting requested requester
requestor hereby kindly please thank thanks sincerely regards dear sir madam hello hi copy copies record records
document documents documentation provide provided providing send sent produce like would wish seek seeking
following regarding regard related relating relate pertaining pertain concerning concern including include includes
respect respectfully attached attach attachment electronic electronically format formats pdf digital via email
emailed mail mailed address addressed contact office public body department dept city county state village town
chicago illinois il section statute law laws applicable available possible advise information informations
responsive response respond reply questions question accordance accordingly amended reference ref thereof
therein herein whereas also additionally furthermore name named fee fees waive waiver cost costs exceed exceeding
dollar dollars prior approval`.split(/\s+/);

export const STOPWORDS = new Set([...ENGLISH, ...BOILERPLATE]);

const DIRECTIONS = { n: 'n', north: 'n', s: 's', south: 's', e: 'e', east: 'e', w: 'w', west: 'w' };
const SUFFIXES = {
  st: 'st', street: 'st', ave: 'ave', av: 'ave', avenue: 'ave', blvd: 'blvd', boulevard: 'blvd', rd: 'rd', road: 'rd',
  dr: 'dr', drive: 'dr', pl: 'pl', place: 'pl', ct: 'ct', court: 'ct', pkwy: 'pkwy', parkway: 'pkwy', ln: 'ln',
  lane: 'ln', ter: 'ter', terrace: 'ter', way: 'way', hwy: 'hwy', highway: 'hwy', sq: 'sq', square: 'sq', cir: 'cir',
  circle: 'cir', expy: 'expy', expressway: 'expy',
};

const MONTHS = {
  jan: 1, january: 1, feb: 2, february: 2, mar: 3, march: 3, apr: 4, april: 4, may: 5, jun: 6, june: 6, jul: 7,
  july: 7, aug: 8, august: 8, sep: 9, sept: 9, september: 9, oct: 10, october: 10, nov: 11, november: 11, dec: 12,
  december: 12,
};

/** Remove contact details so they never enter an index or a model prompt. */
export function scrubContacts(text) {
  return String(text || '')
    .replace(/\b[\w.+-]+@[\w-]+(\.[\w-]+)+\b/g, ' ')
    .replace(/\bhttps?:\/\/\S+/gi, ' ')
    .replace(/(\+?1[\s.-]?)?\(?\b\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}\b/g, ' ');
}

/** Very small suffix stripper. Enough to merge "permits"/"permit", "inspections"/"inspection". */
export function stem(word) {
  let w = word;
  if (w.length > 4 && w.endsWith('ies')) w = `${w.slice(0, -3)}y`;
  else if (w.length > 4 && w.endsWith('sses')) w = w.slice(0, -2);
  else if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss') && !w.endsWith('us') && !w.endsWith('is')) w = w.slice(0, -1);
  if (w.length > 6 && w.endsWith('ing')) w = w.slice(0, -3);
  else if (w.length > 5 && w.endsWith('ed') && !w.endsWith('eed')) w = w.slice(0, -2);
  return w;
}

/** Lower-case word tokens, stop words removed, lightly stemmed. Numbers of 3+ digits are kept (addresses, ids). */
export function tokens(text) {
  const clean = scrubContacts(text).toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ');
  const out = [];
  for (const raw of clean.split(/\s+/)) {
    if (!raw) continue;
    if (/^\d+$/.test(raw)) {
      if (raw.length >= 3) out.push(raw);
      continue;
    }
    if (raw.length < 2 || STOPWORDS.has(raw)) continue;
    const s = stem(raw);
    if (!STOPWORDS.has(s)) out.push(s);
  }
  return out;
}

/** Unigrams plus adjacent bigrams ("building_permit"), which separate record types far better than single words. */
export function terms(text) {
  const t = tokens(text);
  const out = [...t];
  for (let i = 0; i + 1 < t.length; i += 1) out.push(`${t[i]}_${t[i + 1]}`);
  return out;
}

/**
 * Street addresses, normalised to "1830 n besly ct". Handles ranges ("8500-8700 S Cottage Grove")
 * by keeping the first number. A direction letter is optional, the street suffix is required.
 */
export function extractAddresses(text) {
  const src = scrubContacts(text);
  const re = /\b(\d{1,6})(?:\s*-\s*\d{1,6})?\s+(?:(N|S|E|W|North|South|East|West)\.?\s+)?((?:[A-Za-z0-9.']+\s+){0,3}?[A-Za-z0-9.']+)\s+(St|Street|Ave|Av|Avenue|Blvd|Boulevard|Rd|Road|Dr|Drive|Pl|Place|Ct|Court|Pkwy|Parkway|Ln|Lane|Ter|Terrace|Way|Hwy|Highway|Sq|Square|Cir|Circle|Expy|Expressway)\b\.?/gi;
  const found = new Set();
  let m;
  while ((m = re.exec(src))) {
    const num = m[1];
    const dir = m[2] ? DIRECTIONS[m[2].toLowerCase()] : '';
    const name = m[3].toLowerCase().replace(/\./g, '').replace(/\s+/g, ' ').trim();
    if (/^(of|and|the|on|at|for|in)$/.test(name.split(' ')[0])) continue;
    const suffix = SUFFIXES[m[4].toLowerCase().replace(/\./g, '')] || m[4].toLowerCase();
    found.add([num, dir, name, suffix].filter(Boolean).join(' '));
  }
  return [...found];
}

/**
 * Identifiers that pin a request to specific records: bid, contract, case, claim, permit, report or parcel numbers.
 * Returned upper-case without separators so "CB26US003901-1" and "cb26us0039011" compare equal.
 */
export function extractReferences(text) {
  const src = scrubContacts(text);
  const found = new Set();
  const labelled = /\b(?:bid|contract|spec(?:ification)?|solicitation|rfp|rfq|case|claim|permit|parcel|pin|incident|report|order|project|file|docket|ticket|citation|complaint|license|cb|rd|po)\s*(?:no\.?|number|num|#|:|id)?\s*[:#]?\s*([A-Z0-9][A-Z0-9-]{3,})/gi;
  let m;
  while ((m = labelled.exec(src))) {
    const id = m[1].replace(/-/g, '').toUpperCase();
    if (/\d/.test(id) && id.length >= 4 && !/^(19|20)\d\d$/.test(id)) found.add(id);
  }
  // Cook County PINs: 14-32-220-044 or 14-32-220-044-0000
  const pin = /\b(\d{2})-(\d{2})-(\d{3})-(\d{3})(?:-(\d{4}))?\b/g;
  while ((m = pin.exec(src))) found.add(`PIN${m[1]}${m[2]}${m[3]}${m[4]}`);
  // Mixed letter-digit codes such as CB26US003901-1
  const codes = /\b([A-Z]{1,4}\d{2,}[A-Z0-9]*(?:-\d+)?)\b/g;
  while ((m = codes.exec(src))) {
    const id = m[1].replace(/-/g, '').toUpperCase();
    if (id.length >= 6) found.add(id);
  }
  return [...found];
}

/** Years mentioned (1950-2099). */
export function extractYears(text) {
  const out = new Set();
  const re = /\b(19[5-9]\d|20\d\d)\b/g;
  let m;
  while ((m = re.exec(String(text || '')))) out.add(Number(m[1]));
  return [...out].sort((a, b) => a - b);
}

function isoDate(y, mo, d) {
  const date = new Date(Date.UTC(y, mo - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== mo - 1 || date.getUTCDate() !== d) return null;
  return date.toISOString().slice(0, 10);
}

/** Explicit dates in the text, ISO formatted, sorted. Supports 2/17/17, 02/17/2017, Feb 17, 2017, 2017-02-17. */
export function extractDates(text) {
  const src = String(text || '');
  const out = new Set();
  let m;
  const us = /\b(\d{1,2})\/(\d{1,2})\/(\d{2,4})\b/g;
  while ((m = us.exec(src))) {
    let y = Number(m[3]);
    if (y < 100) y += y > 50 ? 1900 : 2000;
    const iso = isoDate(y, Number(m[1]), Number(m[2]));
    if (iso) out.add(iso);
  }
  const named = /\b(jan|january|feb|february|mar|march|apr|april|may|jun|june|jul|july|aug|august|sep|sept|september|oct|october|nov|november|dec|december)\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})\b/gi;
  while ((m = named.exec(src))) {
    const iso = isoDate(Number(m[3]), MONTHS[m[1].toLowerCase()], Number(m[2]));
    if (iso) out.add(iso);
  }
  const iso = /\b(\d{4})-(\d{2})-(\d{2})\b/g;
  while ((m = iso.exec(src))) {
    const v = isoDate(Number(m[1]), Number(m[2]), Number(m[3]));
    if (v) out.add(v);
  }
  return [...out].sort();
}

/** Everything the matcher needs from one piece of text. */
export function fingerprint(text) {
  return {
    terms: terms(text),
    addresses: extractAddresses(text),
    references: extractReferences(text),
    years: extractYears(text),
    dates: extractDates(text),
  };
}
