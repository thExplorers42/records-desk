import test from 'node:test';
import assert from 'node:assert/strict';
import { clockStrip, itemMix, workload, todayView } from '../src/core/view.js';
import { ruleFor } from '../src/core/jurisdictions.js';

const rule = ruleFor('us-il', '2026-12-21', null);
const ask = (n, outcome, extra = {}) => ({ id: `a${n}`, n, text: `Item ${n}`, quote: `item ${n}`, outcome, why: '', ...extra });
const state = (asks, due, extra = {}) => ({ version: 1, jurisdiction: 'us-il', received: '2026-12-21', receivedSource: 'created', events: [], asks, deadline: { due, state: 'running', steps: [] }, sent: [], links: [], ...extra });

test('the clock strip shows only days that count and names the holiday it skips', () => {
  const c = clockStrip({ rule, deadline: { due: '2026-12-29' }, received: '2026-12-21', today: '2026-12-22' });
  assert.deepEqual(c.days.map((d) => d.num), [21, 22, 23, 24, 28, 29]);
  assert.deepEqual(c.days.map((d) => d.state), ['received', 'today', 'left', 'left', 'left', 'left']);
  assert.equal(c.total, 5);
  assert.equal(c.days[4].gap, true);
  assert.equal(c.days[5].due, true);
  assert.match(c.skips[0].name, /Christmas/);
});

test('an overdue clock runs past the due date; a long one becomes a bar; no due date draws nothing', () => {
  const late = clockStrip({ rule, deadline: { due: '2026-12-18' }, received: '2026-12-11', today: '2026-12-22' });
  assert.deepEqual(late.days.slice(-3).map((d) => d.state), ['past', 'late', 'late']);
  assert.equal(clockStrip({ rule, deadline: { due: '2027-02-26' }, received: '2026-12-21', today: '2026-12-22' }).days, null);
  assert.equal(clockStrip({ rule, deadline: { due: null }, received: '2026-12-21', today: '2026-12-22' }), null);
});

test('the Today page: chart totals match the open requests, and Next up is the earliest one ready to send', () => {
  const req = (issueKey, s) => ({ issueKey, summary: issueKey, state: s, created: '2026-12-21T10:00:00Z' });
  const v = todayView({
    requests: [
      req('A-1', state([ask(1, 'published'), ask(2, 'search')], '2026-12-24')),
      req('A-2', state([ask(1, 'search')], '2026-12-18')),
      req('A-3', state([ask(1, 'done')], '2026-12-23')),
    ],
    settings: { jurisdiction: 'us-il', office: 'Office', closures: [] },
    today: '2026-12-22',
    now: Date.parse('2026-12-22T12:00:00Z'),
  });
  assert.equal(v.next.key, 'A-2');
  assert.equal(v.counts.overdue, 1);
  assert.equal(v.answered.length, 1);
  assert.equal(v.workload.bars.reduce((n, b) => n + b.n, 0), 2);
  assert.equal(v.workload.columns[0].label, 'Late');
  assert.deepEqual(v.workload.columns.slice(1, 4).map((c) => c.label), ['Today', 'We 23', 'Th 24']);
  assert.deepEqual(v.open.map((r) => r.key), ['A-2', 'A-1']);
  assert.deepEqual(v.workload.kinds, ['Reply to send']);
  assert.deepEqual(itemMix([ask(1, 'search'), ask(2, 'published')]).map((m) => m.key), ['published', 'search']);
  assert.equal(workload([], { today: '2026-12-22', rule }).bars.length, 0);
});
