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

test('a request for revenue is not the same as one for locations, though both say "speed camera location"', async () => {
  const { matchAsks } = await import('../src/core/match.js');
  const [r] = matchAsks(
    { text: 'Records of revenue obtained from speed camera tickets, including ticket date and time, camera location, recorded speed, and ticket dollar amount', quote: 'revenue obtained from speed camera ticket records' },
    [{ issueKey: 'PRR-29', n: 1, id: 'x', text: 'Copies of records stating the locations of speed cameras.', quote: 'copies of records stating the locations speed cameras' }],
  );
  assert.equal(r.verdict, 'related', JSON.stringify(r));
});

test('unrelated requests: different', () => {
  const { cmp } = setup(corpus);
  assert.equal(cmp(7, 8).verdict, 'different');
  assert.equal(cmp(3, 9).verdict, 'different');
});

test('shared wording reads as phrases, spelled the way the requester wrote them', async () => {
  const { matchAsks, matchPublished } = await import('../src/core/match.js');
  const [r] = matchAsks({ text: 'Records of parking tickets issued in 2024 on Milwaukee Avenue' },
    [{ issueKey: 'PRR-9', n: 2, id: 'y', text: 'Parking tickets issued on the 1600 block of North Milwaukee Avenue during 2024.' }]);
  const wording = r.reasons.find((x) => x.kind === 'wording').text;
  assert.equal(wording, 'Words in common: parking tickets issued, milwaukee avenue');
  // A phrase never jumps a dropped word: "camera and speed camera" is two phrases, not "camera speed camera".
  const [s] = matchAsks({ text: 'All red light camera and speed camera violations issued in 2025' },
    [{ issueKey: 'PRR-11', n: 1, id: 'x', text: 'Red light camera and speed camera violations for 2025, by camera' }]);
  assert.equal(s.reasons.find((x) => x.kind === 'wording').text, 'Words in common: speed camera violations, red light camera');
  const sources = [
    { id: 1, title: 'Red Light Camera Violations', description: 'Violations by camera and day, from July 1, 2014 to present.', columns: ['INTERSECTION', 'CAMERA ID', 'VIOLATION DATE', 'VIOLATIONS'] },
    { id: 2, title: 'Red Light Camera Locations', description: 'Locations of red light cameras.', columns: ['INTERSECTION', 'GO-LIVE DATE'] },
  ];
  const ms = matchPublished('Number of red light camera violations by camera per month since installation.', sources, { todayYear: 2026 });
  const said = Object.fromEntries(ms.map((m) => [m.source.title, m.reasons.find((x) => x.kind === 'wording').text]));
  assert.equal(said['Red Light Camera Violations'], 'Words in common with its title: red light camera violations');
  assert.equal(said['Red Light Camera Locations'], 'Words in common with its title: red light camera');
});

test('released footage answers the same night and half hour, not another half hour or corner', async () => {
  const { matchPublished } = await import('../src/core/match.js');
  const { releasePageBody, pageToSource } = await import('../src/forge/confluence.js');
  const text = 'Red light camera video footage at Narragansett and Fullerton on September 16, 2019, between 4:00 and 4:30 a.m.';
  const body = releasePageBody({ summary: text, requests: [1, 2], files: ['footage.mp4'], released: 'Mon 21 Dec 2026', covers: '2019' });
  // The file links to the copy attached to the page; if attaching failed, the page names it without a link.
  assert.match(body, /<strong>Files:<\/strong> <ac:link><ri:attachment ri:filename="footage\.mp4" \/><\/ac:link>/);
  assert.match(releasePageBody({ summary: text, files: ['footage.mp4'], released: 'x', linkFiles: false }), /<strong>Files:<\/strong> footage\.mp4<\/p>/);
  const page = pageToSource({ id: 99, title: 'Red light camera footage, Narragansett and Fullerton', body: { storage: { value: body } }, webUrl: 'https://example.test/p/99' });
  assert.equal(page.kind, 'page'); // a released page points at itself, not at the file
  assert.equal(page.url, 'https://example.test/p/99');
  assert.doesNotMatch(page.description, /Files|footage\.mp4/);
  const verdict = (ask) => matchPublished(ask, [page], { todayYear: 2026 })[0];
  const same = verdict('Red light camera video at Fullerton & Narragansett, Sept 16 2019, 4:00-4:30 am');
  assert.equal(same.verdict, 'published');
  // What agrees comes first, and the date already says the year: no "It covers 2019 only." after it.
  assert.deepEqual(same.reasons.slice(0, 3).map((r) => r.text), ['Same intersection: Fullerton & Narragansett', 'Same date: 16 Sep 2019', 'Same time: 4:00–4:30 am']);
  assert.ok(!same.reasons.some((r) => /^It covers/.test(r.text)));
  const earlier = verdict('Red light camera video footage at Narragansett & Fullerton on Sept 16, 2019 between 3 am - 3:30 am');
  assert.equal(earlier.verdict, 'related');
  assert.equal(earlier.reasons[0].text, 'Different times: 3:00–3:30 am / 4:00–4:30 am');
  const corner = verdict('Red light camera video at Western & Fullerton on Sept 16 2019 4-4:30 am');
  assert.equal(corner.verdict, 'related');
  assert.equal(corner.reasons[0].text, 'Different intersections: Fullerton & Western / Fullerton & Narragansett');
  // A clerk's own page title with the date and time in it, and a request that spells the month out.
  const dated = pageToSource({ id: 100, title: 'Red light camera video, Fullerton and Narragansett, 16 Sep 2019, 4:00-4:30 am', body: { storage: { value: body } }, webUrl: 'https://example.test/p/100' });
  assert.equal(matchPublished('Red light camera video for Fullerton Ave and Narragansett Ave on September 16, 2019, 4:00 to 4:30 AM', [dated], { todayYear: 2026 })[0].verdict, 'published');
  const night = verdict('Red light camera video at Fullerton & Narragansett on Sept 18 2019 4-4:30 am');
  assert.equal(night.verdict, 'related');
  assert.match(night.reasons[0].text, /^Different dates: 18 Sep 2019 \/ 16 Sep 2019/);
});

test('a search task and its page say which records: place, date and time', async () => {
  const { anchorTitle } = await import('../src/core/similarity.js');
  const { fingerprint } = await import('../src/core/text.js');
  const t = (label, text) => anchorTitle(label, fingerprint(text));
  assert.equal(t('Red light camera video footage', 'Red light camera video footage at Narragansett and Fullerton on September 16, 2019, 4:00 to 4:30 am'),
    'Red light camera video footage, Fullerton & Narragansett, 16 Sep 2019, 4:00–4:30 am');
  assert.equal(t('Speed camera tickets issued', 'All speed camera tickets issued since 2014'), 'Speed camera tickets issued');
  assert.equal(t('Building permits for 1830 N Besly Ct', 'Building permits for 1830 N Besly Ct from 2015 to 2020'), 'Building permits for 1830 N Besly Ct');
});

test('streets named with their suffixes make an intersection; dates can be written day first', async () => {
  const { fingerprint } = await import('../src/core/text.js');
  const { matchPublished } = await import('../src/core/match.js');
  const { releasePageBody, pageToSource } = await import('../src/forge/confluence.js');
  const ask = 'Requesting the red light camera video for Fullerton Ave and Narragansett Ave on September 16, 2019, between 4:00 and 4:30 AM, for an insurance claim.';
  assert.deepEqual(fingerprint(ask).intersections, ['fullerton & narragansett']);
  assert.deepEqual(fingerprint('Red light camera video footage, Fullerton & Narragansett, 16 Sep 2019, 4:00–4:30 am').dates, ['2019-09-16']);
  // The film's follow-up request against the page a release published: what agrees, then the words, once each.
  const title = 'Red light camera video footage, Fullerton & Narragansett, 16 Sep 2019, 4:00–4:30 am';
  const body = releasePageBody({ summary: 'Red light camera video footage at Narragansett and Fullerton on September 16, 2019, 4:00 to 4:30 am', requests: [1, 2], files: ['footage.mp4'], released: 'Mon 21 Dec 2026', covers: '2019' });
  const page = pageToSource({ id: 101, title, body: { storage: { value: body } }, webUrl: 'https://example.test/p/101' });
  const m = matchPublished(ask, [page], { todayYear: 2026 })[0];
  assert.equal(m.verdict, 'published');
  assert.deepEqual(m.reasons.map((r) => r.text), ['Same intersection: Fullerton & Narragansett', 'Same date: 16 Sep 2019', 'Same time: 4:00–4:30 am', 'Words in common with its title: red light camera video footage']);
});
