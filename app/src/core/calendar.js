// Working-day calendars for statutory deadlines.
// Pure functions over ISO date strings (YYYY-MM-DD). No time zones: a request's receipt date is
// resolved to a local calendar date before it reaches this module.
//
// A calendar is data: which weekdays are working days, holiday rules, and one-off closures.
// Rule kinds:
//   { kind: 'fixed', month, day, observe: 'us' | 'uk' | null }   e.g. 4 July
//   { kind: 'nth', month, weekday, n }                          e.g. 3rd Monday of January (n = -1: last)
//   { kind: 'easter', offset }                                  e.g. Good Friday = -2
//   { kind: 'after', ruleId, days }                             e.g. day after Thanksgiving
// 'observe: us'  -> Saturday moves to Friday, Sunday to Monday (5 U.S.C. 6103(b); OPM).
// 'observe: uk'  -> a holiday on a weekend moves to the next working day not already a holiday.

const DAY_MS = 86400000;

export function parseIso(iso) {
  const [y, m, d] = String(iso).slice(0, 10).split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function toIso(date) {
  return date.toISOString().slice(0, 10);
}

export function addDays(iso, n) {
  return toIso(new Date(parseIso(iso).getTime() + n * DAY_MS));
}

/** 0 = Sunday ... 6 = Saturday */
export function weekday(iso) {
  return parseIso(iso).getUTCDay();
}

function nthWeekday(year, month, wd, n) {
  if (n > 0) {
    const first = new Date(Date.UTC(year, month - 1, 1));
    const delta = (wd - first.getUTCDay() + 7) % 7;
    return toIso(new Date(Date.UTC(year, month - 1, 1 + delta + (n - 1) * 7)));
  }
  const last = new Date(Date.UTC(year, month, 0));
  const delta = (last.getUTCDay() - wd + 7) % 7;
  return toIso(new Date(Date.UTC(year, month - 1, last.getUTCDate() - delta)));
}

/** Gregorian Easter Sunday (anonymous algorithm). */
export function easterSunday(year) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return toIso(new Date(Date.UTC(year, month - 1, day)));
}

function ruleDate(rule, year, resolved) {
  switch (rule.kind) {
    case 'fixed':
      return toIso(new Date(Date.UTC(year, rule.month - 1, rule.day)));
    case 'nth':
      return nthWeekday(year, rule.month, rule.weekday, rule.n);
    case 'easter':
      return addDays(easterSunday(year), rule.offset || 0);
    case 'after':
      return resolved[rule.ruleId] ? addDays(resolved[rule.ruleId], rule.days || 1) : null;
    default:
      return null;
  }
}

function inRange(rule, year) {
  return (!rule.from || year >= rule.from) && (!rule.until || year <= rule.until);
}

/** All closure dates of a calendar that fall in `year`, as a Map of ISO date -> holiday name. */
export function holidaysInYear(calendar, year) {
  const out = new Map();
  for (const d of calendar.closures || []) if (d.startsWith(String(year))) out.set(d, 'Office closure');
  // Rules are evaluated for the neighbouring years too, because 'us' observance can move
  // 1 January (a Saturday) back to 31 December of the previous year.
  for (const y of [year - 1, year, year + 1]) {
    const resolved = {};
    const ukQueue = [];
    for (const rule of calendar.holidays || []) {
      if (!inRange(rule, y)) continue;
      const date = ruleDate(rule, y, resolved);
      if (!date) continue;
      resolved[rule.id] = date;
      if (rule.helper) continue; // anchors other rules (e.g. Election Day), not a holiday itself
      const wd = weekday(date);
      if (rule.observe === 'sunday' && wd === 0) {
        const moved = addDays(date, 1);
        if (moved.startsWith(String(year))) out.set(moved, `${rule.name} (observed)`);
      } else if (rule.observe === 'us' && (wd === 6 || wd === 0)) {
        const moved = addDays(date, wd === 6 ? -1 : 1);
        if (moved.startsWith(String(year))) out.set(moved, `${rule.name} (observed)`);
      } else if (rule.observe === 'uk' && (wd === 6 || wd === 0)) {
        ukQueue.push([date, rule.name]);
        if (date.startsWith(String(year))) out.set(date, rule.name);
      } else if (date.startsWith(String(year))) {
        out.set(date, rule.name);
      }
    }
    // UK substitute days: next weekday that is not already a holiday, in date order.
    for (const [date, name] of ukQueue.sort((a, b) => (a[0] < b[0] ? -1 : 1))) {
      let d = addDays(date, 1);
      const taken = (iso) => out.has(iso) || weekday(iso) === 0 || weekday(iso) === 6;
      while (taken(d)) d = addDays(d, 1);
      if (d.startsWith(String(year))) out.set(d, `${name} (substitute day)`);
    }
  }
  return out;
}

const cache = new Map();
function closuresFor(calendar, year) {
  const key = `${calendar.id}:${year}:${(calendar.closures || []).join(',')}`;
  if (!cache.has(key)) {
    if (cache.size > 500) cache.clear();
    cache.set(key, holidaysInYear(calendar, year));
  }
  return cache.get(key);
}

/** Name of the holiday or closure on `iso`, or null. */
export function closureName(calendar, iso) {
  return closuresFor(calendar, Number(iso.slice(0, 4))).get(iso) || null;
}

export function isWorkingDay(calendar, iso) {
  const wd = weekday(iso);
  const working = calendar.workingWeekdays || [1, 2, 3, 4, 5];
  if (!working.includes(wd)) return false;
  return !closuresFor(calendar, Number(iso.slice(0, 4))).has(iso);
}

/** The date `n` working days after `iso` (the start date itself is not counted). */
export function addWorkingDays(calendar, iso, n) {
  let d = iso;
  let k = 0;
  while (k < n) {
    d = addDays(d, 1);
    if (isWorkingDay(calendar, d)) k += 1;
  }
  return d;
}

/** The working day `n` working days before `iso` (n = 0 gives the last working day on or before `iso`). */
export function workingDaysBefore(calendar, iso, n) {
  let d = iso;
  while (!isWorkingDay(calendar, d)) d = addDays(d, -1);
  let k = 0;
  while (k < n) {
    d = addDays(d, -1);
    if (isWorkingDay(calendar, d)) k += 1;
  }
  return d;
}

/** Number of working days strictly after `from` up to and including `to`. Negative if `to` is earlier. */
export function workingDaysBetween(calendar, from, to) {
  if (to === from) return 0;
  let n = 0;
  let d = from;
  if (to > from) {
    // Working days still to come: after `from`, up to and including `to`.
    while (d !== to) {
      d = addDays(d, 1);
      if (isWorkingDay(calendar, d)) n += 1;
    }
    return n;
  }
  // Working days already past `to`: after it, up to and including `from`. A weekend adds none.
  while (d !== to) {
    if (isWorkingDay(calendar, d)) n -= 1;
    d = addDays(d, -1);
  }
  return n;
}

/** First working day on or after `iso`. */
export function nextWorkingDayOnOrAfter(calendar, iso) {
  let d = iso;
  while (!isWorkingDay(calendar, d)) d = addDays(d, 1);
  return d;
}

// ---------------------------------------------------------------------------------------------
// Calendars. Sources are cited per rule set; every install can add its own closure dates.

const US_FEDERAL_RULES = [
  { id: 'new-year', kind: 'fixed', month: 1, day: 1, observe: 'us', name: "New Year's Day" },
  { id: 'mlk', kind: 'nth', month: 1, weekday: 1, n: 3, name: 'Birthday of Martin Luther King, Jr.' },
  { id: 'washington', kind: 'nth', month: 2, weekday: 1, n: 3, name: "Washington's Birthday" },
  { id: 'memorial', kind: 'nth', month: 5, weekday: 1, n: -1, name: 'Memorial Day' },
  { id: 'juneteenth', kind: 'fixed', month: 6, day: 19, observe: 'us', from: 2021, name: 'Juneteenth National Independence Day' },
  { id: 'independence', kind: 'fixed', month: 7, day: 4, observe: 'us', name: 'Independence Day' },
  { id: 'labor', kind: 'nth', month: 9, weekday: 1, n: 1, name: 'Labor Day' },
  { id: 'columbus', kind: 'nth', month: 10, weekday: 1, n: 2, name: 'Columbus Day' },
  { id: 'veterans', kind: 'fixed', month: 11, day: 11, observe: 'us', name: 'Veterans Day' },
  { id: 'thanksgiving', kind: 'nth', month: 11, weekday: 4, n: 4, name: 'Thanksgiving Day' },
  { id: 'christmas', kind: 'fixed', month: 12, day: 25, observe: 'us', name: 'Christmas Day' },
];

export const CALENDARS = {
  'us-federal': {
    id: 'us-federal',
    name: 'US federal holidays',
    source: '5 U.S.C. 6103',
    holidays: US_FEDERAL_RULES,
  },
  // Fitted to the City of Chicago's own FOIA logs: federal holidays plus Lincoln's Birthday and
  // Casimir Pulaski Day reproduce 74.2% of 473,433 logged due dates exactly (data/scripts/10_*).
  'us-il': {
    id: 'us-il',
    name: 'Illinois (federal holidays + Lincoln’s Birthday + Casimir Pulaski Day)',
    source: '5 ILCS 490 (state holidays); fitted to City of Chicago FOIA logs',
    holidays: [
      ...US_FEDERAL_RULES,
      { id: 'lincoln', kind: 'fixed', month: 2, day: 12, observe: 'us', name: "Lincoln's Birthday" },
      { id: 'pulaski', kind: 'nth', month: 3, weekday: 1, n: 1, name: 'Casimir Pulaski Day' },
    ],
  },
  'us-wa': {
    id: 'us-wa',
    name: 'Washington State legal holidays',
    source: 'RCW 1.16.050',
    holidays: [
      ...US_FEDERAL_RULES.filter((r) => r.id !== 'columbus'),
      { id: 'native-american-heritage', kind: 'after', ruleId: 'thanksgiving', days: 1, name: 'Native American Heritage Day' },
    ],
  },
  // Texas PIA s.552.0031: a business day excludes national holidays (Gov't Code 662.003(a)) and state
  // holidays (662.003(b)). Texas does not move a holiday that falls on a weekend. Offices may designate
  // further non-business days; add those as closures.
  'us-tx': {
    id: 'us-tx',
    name: 'Texas (national and state holidays)',
    source: "Tex. Gov't Code 552.0031, 662.003(a)-(b)",
    holidays: [
      { id: 'new-year', kind: 'fixed', month: 1, day: 1, name: "New Year's Day" },
      { id: 'mlk', kind: 'nth', month: 1, weekday: 1, n: 3, name: 'Martin Luther King, Jr., Day' },
      { id: 'confederate-heroes', kind: 'fixed', month: 1, day: 19, name: 'Confederate Heroes Day (state holiday)' },
      { id: 'presidents', kind: 'nth', month: 2, weekday: 1, n: 3, name: "Presidents' Day" },
      { id: 'texas-independence', kind: 'fixed', month: 3, day: 2, name: 'Texas Independence Day (state holiday)' },
      { id: 'san-jacinto', kind: 'fixed', month: 4, day: 21, name: 'San Jacinto Day (state holiday)' },
      { id: 'memorial', kind: 'nth', month: 5, weekday: 1, n: -1, name: 'Memorial Day' },
      { id: 'emancipation', kind: 'fixed', month: 6, day: 19, name: 'Emancipation Day (state holiday)' },
      { id: 'independence', kind: 'fixed', month: 7, day: 4, name: 'Independence Day' },
      { id: 'lbj', kind: 'fixed', month: 8, day: 27, name: 'Lyndon Baines Johnson Day (state holiday)' },
      { id: 'labor', kind: 'nth', month: 9, weekday: 1, n: 1, name: 'Labor Day' },
      { id: 'veterans', kind: 'fixed', month: 11, day: 11, name: 'Veterans Day' },
      { id: 'thanksgiving', kind: 'nth', month: 11, weekday: 4, n: 4, name: 'Thanksgiving Day' },
      { id: 'day-after-thanksgiving', kind: 'after', ruleId: 'thanksgiving', days: 1, name: 'Day after Thanksgiving (state holiday)' },
      { id: 'christmas-eve', kind: 'fixed', month: 12, day: 24, name: 'Christmas Eve (state holiday)' },
      { id: 'christmas', kind: 'fixed', month: 12, day: 25, name: 'Christmas Day' },
      { id: 'day-after-christmas', kind: 'fixed', month: 12, day: 26, name: 'Day after Christmas (state holiday)' },
    ],
  },
  // New York General Construction Law s.24 public holidays; a holiday on a Sunday moves to Monday.
  'us-ny': {
    id: 'us-ny',
    name: 'New York public holidays',
    source: 'N.Y. General Construction Law s.24',
    holidays: [
      { id: 'new-year', kind: 'fixed', month: 1, day: 1, observe: 'sunday', name: "New Year's Day" },
      { id: 'mlk', kind: 'nth', month: 1, weekday: 1, n: 3, name: 'Martin Luther King, Jr. Day' },
      { id: 'lincoln', kind: 'fixed', month: 2, day: 12, observe: 'sunday', name: "Lincoln's Birthday" },
      { id: 'washington', kind: 'nth', month: 2, weekday: 1, n: 3, name: "Washington's Birthday" },
      { id: 'memorial', kind: 'nth', month: 5, weekday: 1, n: -1, name: 'Memorial Day' },
      { id: 'juneteenth', kind: 'fixed', month: 6, day: 19, observe: 'sunday', name: 'Juneteenth', from: 2020 },
      { id: 'independence', kind: 'fixed', month: 7, day: 4, observe: 'sunday', name: 'Independence Day' },
      { id: 'labor', kind: 'nth', month: 9, weekday: 1, n: 1, name: 'Labor Day' },
      { id: 'columbus', kind: 'nth', month: 10, weekday: 1, n: 2, name: 'Columbus Day' },
      { id: 'nov-first-monday', kind: 'nth', month: 11, weekday: 1, n: 1, helper: true, name: '' },
      { id: 'election', kind: 'after', ruleId: 'nov-first-monday', days: 1, name: 'Election Day' },
      { id: 'veterans', kind: 'fixed', month: 11, day: 11, observe: 'sunday', name: 'Veterans Day' },
      { id: 'thanksgiving', kind: 'nth', month: 11, weekday: 4, n: 4, name: 'Thanksgiving Day' },
      { id: 'christmas', kind: 'fixed', month: 12, day: 25, observe: 'sunday', name: 'Christmas Day' },
    ],
  },
  // UK FOIA s.10(6): a working day excludes Saturdays, Sundays, Christmas Day, Good Friday and any
  // bank holiday "in any part of the United Kingdom". Hence the union of the three regions.
  uk: {
    id: 'uk',
    name: 'UK (bank holidays in any part of the UK)',
    source: 'FOIA 2000 s.10(6); Banking and Financial Dealings Act 1971 Sch.1',
    holidays: [
      { id: 'new-year', kind: 'fixed', month: 1, day: 1, observe: 'uk', name: "New Year's Day" },
      { id: 'jan-2', kind: 'fixed', month: 1, day: 2, observe: 'uk', name: '2nd January (Scotland)' },
      { id: 'st-patrick', kind: 'fixed', month: 3, day: 17, observe: 'uk', name: "St Patrick's Day (Northern Ireland)" },
      { id: 'good-friday', kind: 'easter', offset: -2, name: 'Good Friday' },
      { id: 'easter-monday', kind: 'easter', offset: 1, name: 'Easter Monday (not Scotland)' },
      { id: 'early-may', kind: 'nth', month: 5, weekday: 1, n: 1, name: 'Early May bank holiday', until: 2019 },
      { id: 'early-may-2', kind: 'nth', month: 5, weekday: 1, n: 1, name: 'Early May bank holiday', from: 2021 },
      { id: 'spring', kind: 'nth', month: 5, weekday: 1, n: -1, name: 'Spring bank holiday', until: 2021 },
      { id: 'spring-2', kind: 'nth', month: 5, weekday: 1, n: -1, name: 'Spring bank holiday', from: 2023 },
      { id: 'boyne', kind: 'fixed', month: 7, day: 12, observe: 'uk', name: 'Battle of the Boyne (Northern Ireland)' },
      { id: 'summer-scotland', kind: 'nth', month: 8, weekday: 1, n: 1, name: 'Summer bank holiday (Scotland)' },
      { id: 'summer', kind: 'nth', month: 8, weekday: 1, n: -1, name: 'Summer bank holiday' },
      { id: 'st-andrew', kind: 'fixed', month: 11, day: 30, observe: 'uk', name: "St Andrew's Day (Scotland)" },
      { id: 'christmas', kind: 'fixed', month: 12, day: 25, observe: 'uk', name: 'Christmas Day' },
      { id: 'boxing', kind: 'fixed', month: 12, day: 26, observe: 'uk', name: 'Boxing Day' },
    ],
    // Moved or one-off bank holidays proclaimed for particular years.
    closures: ['2020-05-08', '2022-06-02', '2022-06-03', '2022-09-19', '2023-05-08'],
  },
  'calendar-days': {
    id: 'calendar-days',
    name: 'Calendar days',
    source: 'statute counts calendar days',
    workingWeekdays: [0, 1, 2, 3, 4, 5, 6],
    holidays: [],
  },
};

/** A calendar with an install's own closure dates (e.g. office closures, local holidays) merged in. */
export function withClosures(calendar, extraClosures = []) {
  if (!extraClosures.length) return calendar;
  return {
    ...calendar,
    id: `${calendar.id}+${extraClosures.length}`,
    closures: [...new Set([...(calendar.closures || []), ...extraClosures])].sort(),
  };
}
