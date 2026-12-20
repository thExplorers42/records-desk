import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tokens, extractAddresses, extractReferences, extractDates, extractYears, fingerprint, scrubContacts } from '../src/core/text.js';
import { buildIdf, vectorize, compare } from '../src/core/similarity.js';

// Request wording below is adapted from real City of Chicago FOIA request logs (data.cityofchicago.org).

test('boilerplate is ignored', () => {
  const t = tokens('Pursuant to the Illinois Freedom of Information Act, I hereby request copies of the following records');
  assert.deepEqual(t, []);
});

test('plural and singular record types merge', () => {
  assert.deepEqual(tokens('building permits inspections'), ['build', 'permit', 'inspection']);
});

test('addresses are normalised', () => {
  assert.deepEqual(extractAddresses('Zoning Board Of Appeals resolutions for sign located at 1830 N. Besly Court'), ['1830 n besly ct']);
  assert.deepEqual(extractAddresses('Chatham Village Square at 8500-8700 S Cottage Grove Ave, Chicago'), ['8500 s cottage grove ave']);
  assert.deepEqual(extractAddresses('the property at: 5352 North Broadway Street, Chicago, IL'), ['5352 n broadway st']);
});

test('reference numbers are extracted', () => {
  assert.ok(extractReferences('BID:35841470. Behavioral Health Services.').includes('35841470'));
  assert.ok(extractReferences('Project Reference # CB26US003901-1 Property Address').includes('CB26US0039011'));
  assert.ok(extractReferences('Parcel ID 14-32-220-044').includes('PIN14322200'.concat('44')));
});

test('dates and years', () => {
  assert.deepEqual(extractDates('incident that occurred on 2/17/17 at the address'), ['2017-02-17']);
  assert.deepEqual(extractDates('from December 1, 2023 through March 1, 2024'), ['2023-12-01', '2024-03-01']);
  assert.deepEqual(extractYears('permits issued between 2019 and 2021'), [2019, 2021]);
});

test('contact details are scrubbed', () => {
  assert.equal(scrubContacts('mail me at jane.doe@example.com or 312-555-0100').includes('@'), false);
});

function setup(texts) {
  const fps = texts.map(fingerprint);
  const idf = buildIdf(fps.map((f) => f.terms));
  const vs = fps.map((f) => vectorize(f.terms, idf));
  return { fps, vs, cmp: (i, j) => compare(fps[i], fps[j], vs[i], vs[j]) };
}

const corpus = [
  /* 0 */ 'Any building permits, code violations and records of underground storage tanks at 3601 N. Halsted St.',
  /* 1 */ 'Environmental records for 3601 N Halsted Street: permits, violations, underground storage tanks (USTs).',
  /* 2 */ 'Any building permits, code violations and records of underground storage tanks at 5352 N. Broadway St.',
  /* 3 */ 'Copies of all contracts awarded for snow removal services in 2024, including bid tabulations.',
  /* 4 */ 'Bid tabulation and awarded contract for snow removal services, 2024 season.',
  /* 5 */ 'Food inspection reports for restaurants on West Madison Street in 2019.',
  /* 6 */ 'Food inspection reports for restaurants on West Madison Street in 2023.',
  /* 7 */ 'Email logs for the Commissioner from December 1, 2023 through March 1, 2024.',
  /* 8 */ 'Payroll and salary records for all Department of Water Management employees.',
  /* 9 */ 'Red light camera violation data for the intersection of Western and Fullerton.',
];

test('same address, same records: same', () => {
  const { cmp } = setup(corpus);
  const r = cmp(0, 1);
  assert.equal(r.verdict, 'same', JSON.stringify(r));
  assert.ok(r.reasons.some((x) => x.kind === 'address'));
});

test('identical wording, different address: not merged', () => {
  const { cmp } = setup(corpus);
  const r = cmp(0, 2);
  assert.notEqual(r.verdict, 'same', JSON.stringify(r));
  assert.ok(r.reasons.some((x) => x.kind === 'conflict'));
});

test('same contract records phrased differently: same', () => {
  const { cmp } = setup(corpus);
  assert.equal(cmp(3, 4).verdict, 'same', JSON.stringify(cmp(3, 4)));
});

test('same topic, different year: not merged', () => {
  const { cmp } = setup(corpus);
  const r = cmp(5, 6);
  assert.notEqual(r.verdict, 'same', JSON.stringify(r));
});

test('unrelated requests: different', () => {
  const { cmp } = setup(corpus);
  assert.equal(cmp(7, 8).verdict, 'different');
  assert.equal(cmp(3, 9).verdict, 'different');
});
