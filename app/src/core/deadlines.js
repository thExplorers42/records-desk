// Statutory response deadlines.
// The engine is generic; each jurisdiction is data (src/core/jurisdictions.js) with a citation for every rule.
// It never decides what the law requires. It applies the configured rule and explains each step, so a clerk
// can check the arithmetic and the source.

import { CALENDARS, addDays, addWorkingDays, closureName, nextWorkingDayOnOrAfter, withClosures, workingDaysBetween } from './calendar.js';

const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "Tue 29 Dec 2026" */
export function formatDate(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  const wd = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return `${DOW[wd]} ${d} ${MON[m - 1]} ${y}`;
}

function unitLabel(dayType, n) {
  const word = dayType === 'calendar' ? 'calendar day' : dayType === 'working' ? 'working day' : 'business day';
  return `${n} ${word}${n === 1 ? '' : 's'}`;
}

export function calendarFor(rule, extraClosures = []) {
  const base = CALENDARS[rule.calendar] || CALENDARS['us-federal'];
  return withClosures(base, extraClosures);
}

/** Holidays and closures strictly after `from` up to and including `to` that fall on weekdays. */
function skippedClosures(calendar, from, to) {
  const out = [];
  let d = from;
  while (d < to) {
    d = addDays(d, 1);
    const name = closureName(calendar, d);
    if (name) out.push({ date: d, name });
  }
  return out;
}

/** Add a period of `days` of `dayType` to `start`, honouring the rule's roll-forward setting for calendar days. */
export function addPeriod(calendar, start, days, dayType, rollForward = true) {
  if (dayType === 'calendar') {
    const raw = addDays(start, days);
    return rollForward ? nextWorkingDayOnOrAfter(calendar, raw) : raw;
  }
  return addWorkingDays(calendar, start, days);
}

/**
 * Compute the current deadline of one request.
 * @param rule          jurisdiction rule (see jurisdictions.js)
 * @param receivedIso   local date the request was received (YYYY-MM-DD)
 * @param events        [{ type: 'clarification_requested' | 'clarification_received' | 'extended', date }]
 * @param opts          { closures: [ISO dates], today: ISO }
 * @returns {{ due: string|null, state: string, steps: Array<{text:string, citation?:string}>,
 *            acknowledgmentDue: string|null, extended: boolean, pausedSince: string|null, remainingWhenPaused: number|null }}
 */
export function computeDeadline(rule, receivedIso, events = [], opts = {}) {
  const calendar = calendarFor(rule, opts.closures || []);
  const d = rule.deadline;
  const steps = [];
  const ordered = [...events].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));

  steps.push({ text: `Received ${formatDate(receivedIso)}.` });
  if (rule.trackLabel) steps.push({ text: `Handled as: ${rule.trackLabel}.`, citation: d?.citation });

  if (!d || !d.days) {
    steps.push({
      text: d?.note || 'This law sets no fixed number of days. Records Desk uses the target your office configured.',
      citation: d?.citation || rule.citation,
    });
    const target = opts.targetDays || 10;
    const due = addWorkingDays(calendar, receivedIso, target);
    steps.push({ text: `Office target: ${unitLabel('business', target)} → ${formatDate(due)}.` });
    return { due, originalDue: due, state: 'running', steps, acknowledgmentDue: null, extended: false, pausedSince: null, remainingWhenPaused: null, closeBy: null, target: true };
  }

  let start = receivedIso;
  let due = addPeriod(calendar, start, d.days, d.dayType, d.rollForward !== false);
  const originalDue = due;
  const skipped = d.dayType === 'calendar' ? [] : skippedClosures(calendar, start, due);
  steps.push({
    text: `${unitLabel(d.dayType, d.days)} after receipt → ${formatDate(due)}.${skipped.length ? ` Skips ${skipped.map((s) => `${formatDate(s.date)} (${s.name})`).join(', ')}.` : ''}`,
    citation: d.citation,
  });

  const ack = rule.acknowledgment?.days ? addPeriod(calendar, receivedIso, rule.acknowledgment.days, rule.acknowledgment.dayType) : null;
  if (ack) steps.push({ text: `Acknowledgment due ${formatDate(ack)} (${unitLabel(rule.acknowledgment.dayType, rule.acknowledgment.days)}).`, citation: rule.acknowledgment.citation });

  let state = 'running';
  let pausedSince = null;
  let remainingWhenPaused = null;
  let extended = false;
  let clarificationsCounted = 0;
  const clar = rule.clarification || { effect: 'none' };

  for (const ev of ordered) {
    if (ev.type === 'clarification_requested') {
      if (clar.effect === 'none') {
        steps.push({ text: `Clarification asked ${formatDate(ev.date)}. Under the configured rule the deadline does not change.`, citation: clar.citation });
        continue;
      }
      if (clar.maxTimes && clarificationsCounted >= clar.maxTimes) {
        steps.push({ text: `Clarification asked ${formatDate(ev.date)}. The configured rule allows the clock to stop only ${clar.maxTimes === 1 ? 'once' : `${clar.maxTimes} times`}, so the deadline does not change.`, citation: clar.citation });
        continue;
      }
      clarificationsCounted += 1;
      pausedSince = ev.date;
      if (clar.effect === 'pause') {
        remainingWhenPaused = Math.max(0, d.dayType === 'calendar'
          ? Math.round((Date.parse(due) - Date.parse(ev.date)) / 86400000)
          : workingDaysBetween(calendar, ev.date, due));
        state = 'paused';
        steps.push({ text: `Clarification asked ${formatDate(ev.date)}: the clock is paused with ${unitLabel(d.dayType === 'calendar' ? 'calendar' : d.dayType, remainingWhenPaused)} left.`, citation: clar.citation });
      } else {
        state = 'awaiting_clarification';
        steps.push({ text: `Clarification asked ${formatDate(ev.date)}: a new ${unitLabel(d.dayType, d.days)} period starts when the requester replies.`, citation: clar.citation });
      }
    } else if (ev.type === 'clarification_received') {
      if (!pausedSince) continue;
      if (state === 'paused') {
        due = addPeriod(calendar, ev.date, remainingWhenPaused, d.dayType === 'calendar' ? 'calendar' : d.dayType);
        steps.push({ text: `Requester replied ${formatDate(ev.date)}: the clock restarts with ${remainingWhenPaused} days left → ${formatDate(due)}.`, citation: clar.citation });
      } else if (state === 'awaiting_clarification') {
        start = ev.date;
        due = addPeriod(calendar, start, d.days, d.dayType, d.rollForward !== false);
        steps.push({ text: `Requester replied ${formatDate(ev.date)}: ${unitLabel(d.dayType, d.days)} from the reply → ${formatDate(due)}.`, citation: clar.citation });
      }
      state = 'running';
      pausedSince = null;
      remainingWhenPaused = null;
    } else if (ev.type === 'extended') {
      const ext = rule.extension;
      if (!ext || extended || state !== 'running') continue;
      if (ext.noticeBy === 'original_due' && ev.date > originalDue) {
        steps.push({ text: `Extension on ${formatDate(ev.date)} not applied: under the configured rule the notice had to be sent by ${formatDate(originalDue)}.`, citation: ext.citation });
        continue;
      }
      if (ext.days) {
        due = addPeriod(calendar, due, ext.days, ext.dayType || d.dayType);
        steps.push({ text: `Extension noticed ${formatDate(ev.date)}: ${unitLabel(ext.dayType || d.dayType, ext.days)} more from the due date → ${formatDate(due)}.`, citation: ext.citation });
      } else if (ev.until) {
        due = ev.until;
        steps.push({ text: `On ${formatDate(ev.date)} the office set a new date: ${formatDate(due)}.`, citation: ext.citation });
      } else {
        continue;
      }
      extended = true;
    }
  }

  let closeBy = null;
  const lastAsk = [...ordered].reverse().find((e) => e.type === 'clarification_requested');
  const lastReply = [...ordered].reverse().find((e) => e.type === 'clarification_received');
  if (clar.closeIfNoReplyDays && lastAsk && (!lastReply || lastReply.date < lastAsk.date)) {
    closeBy = addPeriod(calendar, lastAsk.date, clar.closeIfNoReplyDays, clar.closeDayType || 'calendar', false);
    steps.push({ text: `If the requester has not replied by ${formatDate(closeBy)}, the request can be treated as withdrawn.`, citation: clar.citation });
  }

  return {
    due: state === 'running' ? due : null,
    originalDue,
    state,
    steps,
    acknowledgmentDue: ack,
    extended,
    pausedSince,
    remainingWhenPaused,
    closeBy,
  };
}

/** Working days from `todayIso` to `dueIso` (negative when overdue). */
export function daysLeft(rule, todayIso, dueIso, closures = []) {
  if (!dueIso) return null;
  const calendar = calendarFor(rule, closures);
  if (rule.deadline?.dayType === 'calendar') {
    return Math.round((Date.parse(dueIso) - Date.parse(todayIso)) / 86400000);
  }
  return workingDaysBetween(calendar, todayIso, dueIso);
}
