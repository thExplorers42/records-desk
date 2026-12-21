// What period a published dataset or page covers, and whether that covers what an ask needs.
// Read from the title ("Taxi Trips (2024-)", "Street Sweeping Schedule - 2026", "... - 2006 Study - Historical")
// and the description ("from July 1, 2014 until present", "1993 to present", "historical for 2006").

const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];

function monthYear(text) {
  const m = /\b(?:(january|february|march|april|may|june|july|august|september|october|november|december)\s+(?:\d{1,2},\s+)?)?((?:19|20)\d{2})\b/i.exec(text);
  if (!m) return null;
  return { year: Number(m[2]), month: m[1] ? MONTHS.indexOf(m[1].toLowerCase()) + 1 : 1, label: m[0] };
}

/** @returns {{from:number|null, to:number|null, label:string}|null} years covered, or null when not stated */
export function coverageOf(title = '', description = '') {
  const t = String(title);
  let m = /\((?:19|20)\d{2}\s*-\s*\)/.exec(t) || /\(((?:19|20)\d{2})-\)/.exec(t);
  if (m) {
    const y = Number(/((?:19|20)\d{2})/.exec(m[0])[1]);
    return { from: y, to: null, label: `${y} onward` };
  }
  m = /\s-\s((?:19|20)\d{2})(?:\s|$)/.exec(t);
  if (m) return { from: Number(m[1]), to: Number(m[1]), label: `${m[1]} only` };
  const d = String(description);
  // Pages written by Records Desk state it plainly: "Covers: 2020 to 2025", "Covers: 2024", "Covers: 2014 to present".
  m = /\bCovers:\s*((?:19|20)\d{2})(?:\s*(?:to|through|–|-)\s*((?:19|20)\d{2}|(?:the\s+)?present))?\b/i.exec(d);
  if (m) {
    const from = Number(m[1]);
    if (!m[2]) return { from, to: from, label: `${from} only` };
    if (/present/i.test(m[2])) return { from, to: null, label: `${from} to present` };
    return { from, to: Number(m[2]), label: `${from}–${m[2]}` };
  }
  m = /\bhistorical for ((?:19|20)\d{2})/i.exec(d);
  if (m) return { from: Number(m[1]), to: Number(m[1]), label: `${m[1]} only` };
  m = /\bfrom\s+((?:[A-Za-z]+\s+(?:\d{1,2},\s+)?)?(?:19|20)\d{2})\s*(?:to|until|through|-)\s*(?:the\s+)?present/i.exec(d)
    || /\b((?:[A-Za-z]+\s+(?:\d{1,2},\s+)?)?(?:19|20)\d{2})\s+(?:to|until|through)\s+(?:the\s+)?present/i.exec(d)
    || /\bTime Period:\s*((?:19|20)\d{2})\s*to present/i.exec(d);
  if (m) {
    const my = monthYear(m[1]);
    if (my) return { from: my.year, to: null, label: `${my.label} to present`, fromMonth: my.month };
  }
  m = /\bfrom\s+((?:19|20)\d{2})\s*(?:to|through|-)\s*((?:19|20)\d{2})\b/i.exec(d);
  if (m) return { from: Number(m[1]), to: Number(m[2]), label: `${m[1]}–${m[2]}` };
  return null;
}

/** Years an ask needs: explicit years, or open-ended phrases such as "since the beginning of the program". */
// "Since the start" in its many wordings: since the beginning of the program, since each camera's installation,
// since the cameras were installed, since the program began, all available years.
const SINCE_START = [
  /\bsince (?:the )?(?:beginning|start|inception|installation|creation|launch|introduction)\b/i,
  /\bsince (?:the |each |every |a |its |their )?[a-z]+(?:'s|s'|s)? (?:installation|inception|start|launch|creation|introduction)\b/i,
  /\bsince (?:the |each |every |a |its |their )?[a-z]+s? (?:was|were) (?:first )?(?:installed|created|launched|started|introduced|put in place)\b/i,
  /\bsince (?:the |this |that )?(?:program|programme|scheme|project|system|policy|camera program)s? (?:began|started|launched|was launched|was created)\b/i,
  /\bsince (?:it|they) (?:began|started|was installed|were installed|was created|were created|launched)\b/i,
  /\ball available years\b|\bhistorical\b|\bfrom (?:the )?(?:beginning|start|inception)\b/i,
];

export function askPeriod(text, todayYear) {
  const src = String(text || '');
  const years = [...src.matchAll(/\b(19[5-9]\d|20\d\d)\b/g)].map((x) => Number(x[1]));
  const sinceStart = SINCE_START.some((re) => re.test(src));
  const lastN = /\b(?:last|past|previous)\s+(\w+)\s+(year|month)s?\b/i.exec(src);
  if (lastN) {
    const words = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twelve: 12 };
    const n = Number(lastN[1]) || words[lastN[1].toLowerCase()] || 1;
    const back = lastN[2].toLowerCase() === 'year' ? n : Math.ceil(n / 12);
    return { from: todayYear - back, to: todayYear, openStart: false };
  }
  if (years.length) {
    // A stated first year ("since 2010", "from January 1, 2024", "2016 - 2020") wins over "since the start".
    const date = String.raw`(?:(?:the\s+)?(?:start|beginning)\s+of\s+(?:the\s+)?(?:year\s+)?)?(?:[A-Z][a-z]+\.?\s+(?:\d{1,2}(?:st|nd|rd|th)?,?\s+)?)?(?:19|20)\d\d\b`;
    const explicitStart = new RegExp(String.raw`\b(?:since|from|between|starting(?:\s+(?:in|from))?|beginning(?:\s+in)?)\s+${date}`, 'i').test(src)
      || /\b(?:19|20)\d\d\s*(?:-|–|to|through)\s*(?:19|20)\d\d\b/i.test(src);
    const toPresent = /\b(?:to|through|until|till)\s+(?:the\s+)?(?:present|date|now|today|most current|most recent)/i.test(src)
      || new RegExp(String.raw`\bsince\s+${date}`, 'i').test(src);
    const to = toPresent ? todayYear : Math.max(...years);
    if (sinceStart && !explicitStart) return { from: null, to, openStart: true };
    return { from: Math.min(...years), to, openStart: false };
  }
  if (sinceStart) return { from: null, to: todayYear, openStart: true };
  return null;
}

/**
 * Does a published source cover the period an ask needs?
 * @returns {{covers:'yes'|'partly'|'no'|'unknown', note:string|null}}
 */
export function checkCoverage(coverage, period) {
  if (!coverage || !period) return { covers: 'unknown', note: null };
  const notes = [];
  const span = coverage.label.replace(/ to present$/, ' to the present').replace(/ onward$/, ' onward');
  if (period.openStart && coverage.from) notes.push('earlier records are not in it');
  else if (period.from != null && coverage.from != null && period.from < coverage.from) notes.push(`records from before ${coverage.from} are not in it`);
  if (period.to != null && coverage.to != null && period.to > coverage.to) notes.push(`records after ${coverage.to} are not in it`);
  const asked = `${period.from ?? ''}${period.to && period.to !== period.from ? `–${period.to}` : ''}`;
  if ((period.from != null && coverage.to != null && period.from > coverage.to)
    || (period.to != null && coverage.from != null && period.to < coverage.from)) {
    return { covers: 'no', note: `It covers ${coverage.label}; the ask is for ${asked}.` };
  }
  if (notes.length) return { covers: 'partly', note: `It covers ${span}, so ${notes.join(', and ')}.` };
  return { covers: 'yes', note: `It covers ${span}.` };
}
