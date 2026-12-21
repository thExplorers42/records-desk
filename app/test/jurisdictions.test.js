import test from 'node:test';
import assert from 'node:assert/strict';
import { JURISDICTIONS, ruleFor, getJurisdiction } from '../src/core/jurisdictions.js';
import { computeDeadline } from '../src/core/deadlines.js';
import { CALENDARS, holidaysInYear } from '../src/core/calendar.js';

test('every jurisdiction has statute metadata, a deadline citation and a clarification effect', () => {
  assert.equal(JURISDICTIONS.length, 10);
  for (const j of JURISDICTIONS) {
    assert.ok(j.name && j.shortName && j.sourceUrl, `${j.id} metadata`);
    const rule = ruleFor(j.id, '2026-12-21');
    assert.ok(rule.deadline?.citation, `${j.id} deadline citation`);
    assert.ok(['none', 'pause', 'restart', 'start_on_receipt'].includes(rule.clarification.effect), `${j.id} effect`);
    assert.ok(CALENDARS[rule.calendar], `${j.id} calendar ${rule.calendar}`);
  }
  assert.equal(getJurisdiction('nope').id, 'us-il');
});

test('Illinois: 5 business days, commercial track, extension notice window', () => {
  const r = computeDeadline(ruleFor('us-il', '2026-12-21'), '2026-12-21');
  assert.equal(r.due, '2026-12-29');
  const commercial = computeDeadline(ruleFor('us-il', '2026-12-21', 'commercial'), '2026-12-21');
  // 21 working days from Mon 21 Dec 2026, skipping 25 Dec, 1 Jan and MLK Day (18 Jan 2027).
  assert.equal(commercial.due, '2027-01-22');
  assert.match(commercial.steps[1].text, /Commercial purpose/);
  const late = computeDeadline(ruleFor('us-il', '2026-12-21'), '2026-12-21', [{ type: 'extended', date: '2026-12-30' }]);
  assert.equal(late.due, '2026-12-29');
  assert.ok(late.steps.some((s) => /not applied/.test(s.text)));
  const inTime = computeDeadline(ruleFor('us-il', '2026-12-21'), '2026-12-21', [{ type: 'extended', date: '2026-12-28' }]);
  assert.equal(inTime.due, '2027-01-06');
});

test('Texas: state holidays count, clarification restarts and sets a withdrawal date', () => {
  const tx = holidaysInYear(CALENDARS['us-tx'], 2027);
  assert.equal(tx.get('2027-01-19'), 'Confederate Heroes Day (state holiday)');
  assert.equal(tx.get('2027-12-24'), 'Christmas Eve (state holiday)');
  const r = computeDeadline(ruleFor('us-tx', '2027-01-04'), '2027-01-04');
  assert.equal(r.due, '2027-01-20'); // skips MLK Day (18th) and Confederate Heroes Day (19th)
  const asked = computeDeadline(ruleFor('us-tx', '2027-01-04'), '2027-01-04', [{ type: 'clarification_requested', date: '2027-01-06' }]);
  assert.equal(asked.state, 'awaiting_clarification');
  assert.equal(asked.due, null);
  assert.equal(asked.closeBy, '2027-03-08'); // 61 calendar days after 6 Jan
  const replied = computeDeadline(ruleFor('us-tx', '2027-01-04'), '2027-01-04', [
    { type: 'clarification_requested', date: '2027-01-06' },
    { type: 'clarification_received', date: '2027-01-11' },
  ]);
  assert.equal(replied.due, '2027-01-27'); // 10 business days from 11 Jan, skipping 18 and 19 Jan
  assert.equal(replied.closeBy, null);
});

test('California switches from calendar days to business days on 1 Jan 2027', () => {
  const before = computeDeadline(ruleFor('us-ca', '2026-12-21'), '2026-12-21');
  assert.equal(before.due, '2026-12-31');
  const after = computeDeadline(ruleFor('us-ca', '2027-01-04'), '2027-01-04');
  assert.equal(after.due, '2027-01-19');
});

test('New York: Election Day is a holiday', () => {
  const ny = holidaysInYear(CALENDARS['us-ny'], 2026);
  assert.equal(ny.get('2026-11-03'), 'Election Day');
  assert.ok(![...ny.values()].includes(''));
  const r = computeDeadline(ruleFor('us-ny', '2026-10-29'), '2026-10-29');
  assert.equal(r.due, '2026-11-06');
});

test('UK via the jurisdiction table matches the statute arithmetic', () => {
  const r = computeDeadline(ruleFor('uk', '2026-12-21'), '2026-12-21');
  assert.equal(r.due, '2027-01-22');
  const waiting = computeDeadline(ruleFor('uk', '2026-12-21'), '2026-12-21', [{ type: 'clarification_requested', date: '2026-12-22' }]);
  assert.equal(waiting.state, 'awaiting_clarification');
  assert.ok(waiting.closeBy > '2027-03-01');
});

test('laws without a fixed extension take the date the office sets', () => {
  const r = computeDeadline(ruleFor('us-wa', '2026-12-21'), '2026-12-21', [{ type: 'extended', date: '2026-12-23', until: '2027-02-15' }]);
  assert.equal(r.due, '2027-02-15');
  const noDate = computeDeadline(ruleFor('us-wa', '2026-12-21'), '2026-12-21', [{ type: 'extended', date: '2026-12-23' }]);
  assert.equal(noDate.extended, false);
});

test('Florida has no fixed deadline and uses the office target', () => {
  const r = computeDeadline(ruleFor('us-fl', '2026-12-21'), '2026-12-21', [], { targetDays: 10 });
  assert.equal(r.target, true);
  assert.ok(r.due > '2026-12-31');
});

test('federal pause works once and New Mexico counts calendar days without roll-forward', () => {
  const fed = computeDeadline(ruleFor('us-fed', '2027-01-04'), '2027-01-04', [
    { type: 'clarification_requested', date: '2027-01-13' },
    { type: 'clarification_received', date: '2027-01-20' },
  ]);
  assert.equal(fed.due, '2027-02-08');
  const nm = computeDeadline(ruleFor('us-nm', '2026-12-21'), '2026-12-21');
  assert.equal(nm.due, '2027-01-05');
  assert.equal(nm.acknowledgmentDue, '2026-12-24');
});
