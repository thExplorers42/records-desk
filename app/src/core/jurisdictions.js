// Records laws as data. Each rule drives the deadline engine (deadlines.js) and carries a citation for every step.
// Sources: research/statutes.md and research/statutes.json (statute text read on official sites, 2026-12-21).
// `verify: true` marks rules with points a human should confirm (shown in settings). Not legal advice.
//
// Where the law is unclear about weekends or holidays, the rule uses the EARLIER date (no roll-forward),
// so Records Desk never tells a clerk they have more time than they might.
//
// Clarification effects:
//   none              asking for clarification does not change the deadline
//   pause             the clock stops while waiting and resumes with the days that were left (maxTimes caps it)
//   restart           a new full period starts when the requester replies
//   start_on_receipt  the request only counts as received once the clarification arrives (same arithmetic as restart)

import { STATUTES } from './statutes.js';

const RULES = [
  {
    id: 'us-il',
    calendar: 'us-il',
    deadline: { days: 5, dayType: 'business', citation: '5 ILCS 140/3(d)' },
    extension: {
      days: 5, dayType: 'business', citation: '5 ILCS 140/3(e)-(f)',
      noticeBy: 'original_due',
      notice: 'Tell the requester why you need more time and the date they will get a response. Send it within 5 business days of receipt.',
    },
    clarification: {
      effect: 'none', citation: '5 ILCS 140/3(g)',
      note: 'Asking for clarification does not pause the 5-business-day clock. For a broad category request, offer the requester the chance to narrow it before treating it as unduly burdensome.',
    },
    acknowledgment: null,
    referral: { allowed: true, citation: '5 ILCS 140/8.5' },
    tracks: [
      { id: 'commercial', label: 'Commercial purpose', deadline: { days: 21, dayType: 'working', citation: '5 ILCS 140/3.1(a)' } },
      { id: 'recurrent', label: 'Recurrent requester', deadline: { days: 21, dayType: 'business', citation: '5 ILCS 140/3.2(a)' } },
    ],
  },
  {
    id: 'us-fed',
    calendar: 'us-federal',
    deadline: { days: 20, dayType: 'working', citation: '5 U.S.C. 552(a)(6)(A)(i)' },
    extension: { days: 10, dayType: 'working', citation: '5 U.S.C. 552(a)(6)(B)(i)', notice: 'Written notice setting out the unusual circumstances and the date a determination is expected.' },
    clarification: {
      effect: 'pause', maxTimes: 1, citation: '5 U.S.C. 552(a)(6)(A)(ii)',
      note: 'The agency may stop the clock once to ask for information it reasonably needs.',
    },
    acknowledgment: null,
    referral: { allowed: true, citation: '5 U.S.C. 552(a)(2)(D), (a)(3)(A)' },
    publishRule: {
      citation: '5 U.S.C. 552(a)(2)(D)(ii)',
      text: 'Records released under FOIA that have been requested 3 or more times must be made available in the electronic reading room.',
      threshold: 3,
    },
  },
  {
    id: 'us-tx',
    calendar: 'us-tx',
    deadline: { days: 10, dayType: 'business', citation: "Tex. Gov't Code 552.221(d), 552.301(b)" },
    extension: { days: null, dayType: 'business', citation: "Tex. Gov't Code 552.221(d)", notice: 'Certify in writing that the information cannot be produced within 10 business days and set a date and hour within a reasonable time.' },
    clarification: {
      effect: 'restart', closeIfNoReplyDays: 61, closeDayType: 'calendar', citation: "Tex. Gov't Code 552.222(b), (d); City of Dallas v. Abbott (2010)",
      note: 'A good-faith clarification request restarts the 10-business-day period when the requester replies. With no reply by the 61st day, the request is considered withdrawn.',
    },
    acknowledgment: null,
    referral: { allowed: true, citation: "Tex. Gov't Code 552.221(b-1)" },
  },
  {
    id: 'us-wa',
    calendar: 'us-wa',
    deadline: { days: 5, dayType: 'business', citation: 'RCW 42.56.520(1)' },
    extension: { days: null, dayType: 'business', citation: 'RCW 42.56.520(1)(c), (2)', notice: 'Acknowledge the request and give a reasonable estimate of the time needed.' },
    clarification: {
      effect: 'none', closeIfNoReplyDays: 30, closeDayType: 'calendar', citation: 'RCW 42.56.520(1)(d), (3); WAC 44-14-04003',
      note: 'Asking for clarification, with an estimate, is itself a valid 5-day response. If the requester does not clarify, the agency need not respond further.',
    },
    acknowledgment: { days: 5, dayType: 'business', citation: 'RCW 42.56.520(1)(c)' },
    referral: { allowed: true, citation: 'RCW 42.56.520(1)(b)' },
  },
  {
    id: 'uk',
    calendar: 'uk',
    deadline: { days: 20, dayType: 'working', citation: 'FOIA 2000 s.10(1), (6)' },
    extension: { days: 20, dayType: 'working', citation: 'FOIA 2000 s.10(3); ICO guidance', notice: 'Only to consider the public interest. Issue a refusal notice in time and give an estimated date.' },
    clarification: {
      effect: 'start_on_receipt', closeIfNoReplyDays: 60, closeDayType: 'working', citation: 'FOIA 2000 s.1(3), s.10(6)(b)',
      note: 'The 20 working days start when the clarification arrives.',
    },
    acknowledgment: null,
    referral: { allowed: true, citation: 'FOIA 2000 s.21' },
  },
  {
    id: 'us-ny',
    calendar: 'us-ny',
    deadline: { days: 5, dayType: 'business', citation: 'N.Y. Pub. Off. Law 89(3)(a); 21 NYCRR 1401.5(c)' },
    extension: { days: null, dayType: 'business', citation: 'N.Y. Pub. Off. Law 89(3)(a)', notice: 'Acknowledge in writing with an approximate date, reasonable under the circumstances, when the request will be granted or denied.' },
    clarification: {
      effect: 'start_on_receipt', citation: 'N.Y. Pub. Off. Law 89(3)(a) ("reasonably described")',
      note: 'Read here as: the clock runs from receipt of a request that reasonably describes the records.',
    },
    acknowledgment: { days: 5, dayType: 'business', citation: 'N.Y. Pub. Off. Law 89(3)(a)' },
    referral: { allowed: true, citation: '21 NYCRR 1401.5(b)' },
  },
  {
    id: 'us-ca',
    calendar: 'us-federal',
    // AB 1821 (Stats. 2026, ch. 899) changes the 10/14 calendar days to business days from 1 Jan 2027.
    versions: [
      {
        until: '2026-12-31',
        deadline: { days: 10, dayType: 'calendar', rollForward: false, citation: 'Cal. Gov. Code 7922.535(a)' },
        extension: { days: 14, dayType: 'calendar', citation: 'Cal. Gov. Code 7922.535(b)' },
      },
      {
        from: '2027-01-01',
        deadline: { days: 10, dayType: 'business', citation: 'Cal. Gov. Code 7922.535(a), as amended by AB 1821 (2026)' },
        extension: { days: 14, dayType: 'business', citation: 'Cal. Gov. Code 7922.535(b), as amended by AB 1821 (2026)' },
      },
    ],
    clarification: { effect: 'none', citation: 'Cal. Gov. Code 7922.600', note: 'The agency must help the requester describe the records; this does not stop the clock.' },
    acknowledgment: null,
    referral: { allowed: true, citation: 'Cal. Gov. Code 7922.545' },
  },
  {
    id: 'us-nm',
    calendar: 'us-federal', // only the 3-business-day acknowledgment uses it; the 15 days are calendar days
    deadline: { days: 15, dayType: 'calendar', rollForward: false, citation: 'NMSA 1978, 14-2-8(D)' },
    extension: { days: null, dayType: 'calendar', citation: 'NMSA 1978, 14-2-10', notice: 'Explain in writing that the request is excessively burdensome or broad and when the records will be available.' },
    clarification: { effect: 'none', citation: 'NMSA 1978, 14-2-8(C)' },
    acknowledgment: { days: 3, dayType: 'business', citation: 'NMSA 1978, 14-2-8(D)' },
    referral: { allowed: false, citation: null },
  },
  {
    id: 'us-fl',
    calendar: 'us-federal',
    deadline: { days: null, citation: 'Fla. Stat. 119.07(1)', note: 'Florida law sets no number of days: records must be provided promptly and in good faith. The due date is your office target.' },
    extension: { days: null, dayType: 'business', citation: 'Fla. Stat. 119.07(1)' },
    clarification: { effect: 'none', citation: 'Fla. Stat. 119.07(1)' },
    acknowledgment: null,
    referral: { allowed: false, citation: 'Fla. AG Government-in-the-Sunshine Manual' },
  },
  {
    id: 'in-rti',
    calendar: 'calendar-days',
    deadline: { days: 30, dayType: 'calendar', rollForward: false, citation: 'RTI Act 2005 s.7(1)' },
    extension: { days: null, dayType: 'calendar', citation: 'RTI Act 2005 s.7(1)' },
    clarification: { effect: 'none', citation: 'RTI Act 2005 s.6, s.7(3)(a)' },
    acknowledgment: null,
    referral: { allowed: false, citation: null },
    tracks: [{ id: 'life-liberty', label: 'Life or liberty of a person (48 hours)', deadline: { days: 2, dayType: 'calendar', rollForward: false, citation: 'RTI Act 2005 s.7(1) proviso' } }],
  },
];

/** All jurisdictions with display metadata merged in. */
export const JURISDICTIONS = RULES.map((r) => ({ ...STATUTES[r.id], ...r }));

export const DEFAULT_JURISDICTION = 'us-il';

export function getJurisdiction(id) {
  return JURISDICTIONS.find((j) => j.id === id) || JURISDICTIONS.find((j) => j.id === DEFAULT_JURISDICTION);
}

/**
 * The engine rule that applies to a request: picks the version in force on the received date and applies a
 * track (e.g. Illinois commercial requests) if one is chosen.
 */
export function ruleFor(jurisdictionId, receivedIso, trackId = null) {
  const j = getJurisdiction(jurisdictionId);
  let rule = { ...j };
  if (j.versions) {
    const v = j.versions.find((x) => (!x.from || receivedIso >= x.from) && (!x.until || receivedIso <= x.until)) || j.versions[j.versions.length - 1];
    rule = { ...rule, deadline: v.deadline, extension: v.extension, version: v.from ? `from ${v.from}` : `until ${v.until}` };
  }
  const track = trackId && (j.tracks || []).find((t) => t.id === trackId);
  if (track) rule = { ...rule, deadline: track.deadline, track: track.id, trackLabel: track.label };
  return rule;
}

/** Short list for pickers: id, label, verify flag. */
export function jurisdictionOptions() {
  return JURISDICTIONS.map((j) => ({ id: j.id, label: `${j.shortName} (${j.citation})`, verify: j.verify }));
}
