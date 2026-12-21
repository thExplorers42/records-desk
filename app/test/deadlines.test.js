import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CALENDARS, holidaysInYear, addWorkingDays, workingDaysBetween, easterSunday, isWorkingDay } from '../src/core/calendar.js';
import { computeDeadline, formatDate } from '../src/core/deadlines.js';

const IL = {
  id: 'us-il', calendar: 'us-il',
  deadline: { days: 5, dayType: 'business', citation: '5 ILCS 140/3(d)' },
  extension: { days: 5, dayType: 'business', citation: '5 ILCS 140/3(e)' },
  clarification: { effect: 'none' },
};
const FED = {
  id: 'us-federal', calendar: 'us-federal',
  deadline: { days: 20, dayType: 'working', citation: '5 U.S.C. 552(a)(6)(A)(i)' },
  clarification: { effect: 'pause', maxTimes: 1, citation: '5 U.S.C. 552(a)(6)(A)(ii)(I)' },
  extension: { days: 10, dayType: 'working', citation: '5 U.S.C. 552(a)(6)(B)(i)' },
};
const UK = { id: 'uk', calendar: 'uk', deadline: { days: 20, dayType: 'working', citation: 'FOIA 2000 s.10(1)' }, clarification: { effect: 'start_on_receipt' } };
const TX = { id: 'us-tx', calendar: 'us-federal', deadline: { days: 10, dayType: 'business', citation: 'Gov’t Code 552.221(d)' }, clarification: { effect: 'restart' } };

test('Illinois calendar reproduces 200 real City of Chicago logged due dates', () => {
  const { cases } = JSON.parse(readFileSync(new URL('./fixtures/chicago_il_due_dates.json', import.meta.url)));
  assert.equal(cases.length, 200);
  const misses = cases.filter((c) => computeDeadline(IL, c.received).due !== c.due);
  assert.deepEqual(misses, []);
});

test('US federal holidays: observance moves weekend holidays', () => {
  const h2021 = holidaysInYear(CALENDARS['us-federal'], 2021);
  assert.ok(h2021.has('2021-06-18'), 'Juneteenth 2021 (Saturday) observed Friday 18 June');
  assert.ok(h2021.has('2021-12-31'), 'New Year 2022 (Saturday) observed Friday 31 Dec 2021');
  assert.ok(h2021.has('2021-12-24'), 'Christmas 2021 (Saturday) observed Friday 24 Dec');
  assert.equal(holidaysInYear(CALENDARS['us-federal'], 2026).get('2026-11-26'), 'Thanksgiving Day');
});

test('Easter and UK bank holidays including substitutes in any part of the UK', () => {
  assert.equal(easterSunday(2026), '2026-04-05');
  assert.equal(easterSunday(2027), '2027-03-28');
  const uk = CALENDARS.uk;
  for (const d of ['2026-12-25', '2026-12-28', '2027-01-01', '2027-01-04', '2027-03-26', '2027-03-29', '2027-03-17', '2027-07-12', '2027-11-30'])
    assert.equal(isWorkingDay(uk, d), false, d);
  assert.equal(isWorkingDay(uk, '2026-12-29'), true);
});

test('UK FOIA: 20 working days over Christmas and New Year', () => {
  const r = computeDeadline(UK, '2026-12-21');
  assert.equal(r.due, '2027-01-22');
  assert.match(r.steps[1].text, /Skips/);
});

test('US federal FOIA: 20 working days, MLK day skipped', () => {
  assert.equal(computeDeadline(FED, '2026-12-21').due, '2027-01-21');
});

test('federal tolling pauses the clock once and resumes with the days left', () => {
  const ev = [{ type: 'clarification_requested', date: '2027-01-13' }];
  const paused = computeDeadline(FED, '2027-01-04', ev);
  assert.equal(paused.state, 'paused');
  assert.equal(paused.due, null);
  assert.equal(paused.remainingWhenPaused, 13);
  const resumed = computeDeadline(FED, '2027-01-04', [...ev, { type: 'clarification_received', date: '2027-01-20' }]);
  assert.equal(resumed.due, '2027-02-08');
  const second = computeDeadline(FED, '2027-01-04', [...ev, { type: 'clarification_received', date: '2027-01-20' }, { type: 'clarification_requested', date: '2027-01-25' }]);
  assert.equal(second.state, 'running', 'only one tolling clarification is allowed');
  assert.equal(second.due, '2027-02-08');
});

test('a restart rule starts a new period from the requester reply', () => {
  const ev = [{ type: 'clarification_requested', date: '2027-01-06' }];
  assert.equal(computeDeadline(TX, '2027-01-04', ev).state, 'awaiting_clarification');
  assert.equal(computeDeadline(TX, '2027-01-04', [...ev, { type: 'clarification_received', date: '2027-01-11' }]).due, '2027-01-26');
});

test('Illinois: clarification does not move the deadline; extension adds 5 business days', () => {
  const base = computeDeadline(IL, '2026-12-21');
  assert.equal(base.due, '2026-12-29');
  const clar = computeDeadline(IL, '2026-12-21', [{ type: 'clarification_requested', date: '2026-12-22' }]);
  assert.equal(clar.due, '2026-12-29');
  const ext = computeDeadline(IL, '2026-12-21', [{ type: 'extended', date: '2026-12-28' }]);
  assert.equal(ext.due, '2027-01-06');
  assert.equal(ext.extended, true);
});

test('working-day helpers agree with each other', () => {
  const cal = CALENDARS['us-il'];
  const due = addWorkingDays(cal, '2027-02-10', 5);
  assert.equal(workingDaysBetween(cal, '2027-02-10', due), 5);
  assert.equal(workingDaysBetween(cal, due, '2027-02-10'), -5);
  // Overdue counts the working days since the due date: a weekend adds none.
  assert.equal(workingDaysBetween(cal, '2026-12-18', '2026-12-17'), -1); // Friday, due Thursday
  assert.equal(workingDaysBetween(cal, '2026-12-20', '2026-12-17'), -1); // Sunday
  assert.equal(workingDaysBetween(cal, '2026-12-21', '2026-12-17'), -2); // Monday
  assert.equal(workingDaysBetween(cal, '2026-12-20', '2026-12-22'), 2); // Sunday, due Tuesday
  assert.equal(formatDate('2027-01-22'), 'Fri 22 Jan 2027');
});
