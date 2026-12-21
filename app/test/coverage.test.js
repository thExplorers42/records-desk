import test from 'node:test';
import assert from 'node:assert/strict';
import { askPeriod, checkCoverage, coverageOf } from '../src/core/coverage.js';

test('periods are read the way requesters write them', () => {
  const p = (t) => askPeriod(t, 2026);
  assert.deepEqual(p("since each camera's installation"), { from: null, to: 2026, openStart: true });
  assert.deepEqual(p('per month since each camera was installed'), { from: null, to: 2026, openStart: true });
  assert.deepEqual(p('tickets since the program began'), { from: null, to: 2026, openStart: true });
  assert.deepEqual(p('since 2010'), { from: 2010, to: 2026, openStart: false });
  assert.deepEqual(p('since the start of the year 2024'), { from: 2024, to: 2026, openStart: false });
  assert.deepEqual(p('from January 1, 2023 until the most current day available'), { from: 2023, to: 2026, openStart: false });
  assert.deepEqual(p('between January 1, 2024 and December 31, 2024'), { from: 2024, to: 2024, openStart: false });
  assert.deepEqual(p('for the years: 2016 - 2020'), { from: 2016, to: 2020, openStart: false });
  assert.deepEqual(p('since the beginning of the program through 2024'), { from: null, to: 2024, openStart: true });
  assert.deepEqual(p('the past two years'), { from: 2024, to: 2026, openStart: false });
  assert.equal(p('I have been waiting since Monday'), null);
});

test('a dataset that starts in 2014 only partly covers "since installation"', () => {
  const cov = coverageOf('Red Light Camera Violations', 'The data reflects violations that occurred from July 1, 2014 until present.');
  const since = checkCoverage(cov, askPeriod("since camera's installation", 2026));
  assert.equal(since.covers, 'partly');
  assert.match(since.note, /2014/);
  assert.equal(checkCoverage(cov, askPeriod('in 2024', 2026)).covers, 'yes');
  assert.equal(checkCoverage(cov, askPeriod('in 2010', 2026)).covers, 'no');
});
