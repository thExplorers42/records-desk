import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { prepareRequest, askId, verifiedModelAsks } from '../src/core/prepare.js';
import { indexSource } from '../src/core/match.js';
import { toText } from '../src/core/letters.js';
import { blocksToAdf } from '../src/core/adf.js';
import { CALENDARS, workingDaysBefore } from '../src/core/calendar.js';

const samples = JSON.parse(fs.readFileSync(new URL('../src/sample/requests.json', import.meta.url))).requests;
const room = JSON.parse(fs.readFileSync(new URL('../src/sample/reading-room.json', import.meta.url))).entries.map(indexSource);
const TODAY = '2026-12-21';
const settings = { jurisdiction: 'us-il', closures: [], office: 'Records office' };

// Prepare the sample requests in arrival order, the way the app does as they come in.
function runAll() {
  const order = samples.map((s, i) => ({ ...s, sampleKey: s.key, key: `PRR-${i + 1}` }))
    .sort((a, b) => b.receivedBusinessDaysAgo - a.receivedBusinessDaysAgo);
  const out = {};
  const openAsks = [];
  for (const s of order) {
    const received = workingDaysBefore(CALENDARS['us-il'], TODAY, s.receivedBusinessDaysAgo);
    const { state, replyBlocks, noteBlocks } = prepareRequest({
      request: { key: s.key, summary: s.summary, description: s.description, received },
      settings, sources: room, openAsks, today: TODAY, now: `${TODAY}T12:00:00Z`,
    });
    out[s.key] = { sample: s, state, reply: toText(replyBlocks), note: toText(noteBlocks), replyBlocks };
    for (const a of state.asks) openAsks.push({ issueKey: s.key, n: a.n, id: a.id, text: a.text, outcome: a.outcome });
  }
  return Object.fromEntries(Object.values(out).map((v) => [v.sample.sampleKey, v]));
}

const R = runAll();

test('the six-part letter splits into six asks with the right outcomes', () => {
  const { state, reply } = R['letter-6'];
  assert.equal(state.asks.length, 6);
  const [a1, , , , a5, a6] = state.asks;
  assert.equal(a1.outcome, 'published');
  assert.equal(a1.source.title, 'Red Light Camera Locations');
  assert.equal(a5.outcome, 'search');
  assert.equal(a5.partial?.title, 'Red Light Camera Violations');
  assert.match(a5.partial.reasons.map((r) => r.text).join(' '), /2014/);
  assert.equal(a6.outcome, 'search'); // "the same data requested above" inherits "since the beginning of the program"
  assert.equal(a6.partial?.title, 'Speed Camera Violations');
  assert.match(reply, /5 ILCS 140\/8\.5/);
  assert.match(reply, /Red Light Camera Locations: https:\/\/data\.cityofchicago\.org\/d\/thvf-6diy/);
  assert.ok(state.instructions.some((i) => /before denying/.test(i)));
});

test('look-alike requests from different requesters share the work; a different time window does not', () => {
  const b = R['rlc-4am-b'].state.asks[0];
  assert.equal(b.outcome, 'shared');
  assert.equal(b.shared.issueKey, R['rlc-4am-a'].sample.key);
  assert.match(b.shared.reasons.map((r) => r.text).join(' '), /Same intersection: fullerton & narragansett/);
  const a = R['rlc-4am-a'].state.asks[0];
  assert.equal(a.outcome, 'search');
  assert.ok(a.related?.some((r) => r.kind === 'request' && r.issueKey === R['rlc-3am'].sample.key));
  assert.match(a.related.find((r) => r.kind === 'request').reasons.map((r) => r.text).join(' '), /Different times/);
  assert.deepEqual(R['rlc-4am-b'].state.links, [R['rlc-4am-a'].sample.key]);
  assert.match(R['rlc-4am-b'].note, /Linked to PRR-\d+ \(same records\)/);
});

test('the two payment-method requests share one search', () => {
  const b = R['pay-b'].state.asks[0];
  assert.equal(b.outcome, 'shared');
  assert.equal(b.shared.issueKey, R['pay-a'].sample.key);
  assert.equal(R['pay-a'].state.asks[0].outcome, 'search');
});

test('published datasets answer simple asks; broad asks get a specific question', () => {
  assert.equal(R['speed-locations'].state.asks[0].outcome, 'published');
  assert.equal(R['speed-locations'].state.asks[0].source.title, 'Speed Camera Locations');
  const tc = R['traffic-counts'].state.asks[0];
  assert.equal(tc.outcome, 'published');
  assert.ok(tc.source.reasons.some((r) => /check it covers 2016–2020/.test(r.text)));
  const broad = R['all-fines'].state.asks[0];
  assert.equal(broad.outcome, 'clarify');
  assert.match(broad.question, /period/);
  assert.ok(broad.helpful, 'points to related published data');
  assert.match(R['all-fines'].reply, /could you tell us/);
});

test('specific requests that are not published need a search', () => {
  for (const key of ['manuals', 'data-sharing', 'revenue-tickets', 'revenue-2025']) {
    for (const a of R[key].state.asks) assert.equal(a.outcome, 'search', `${key} item ${a.n}`);
  }
  assert.equal(R['manuals'].state.asks.length, 2);
  assert.ok(!R['manuals'].state.asks[0].text.startsWith(')'));
});

test('deadline and summary are set for every request', () => {
  for (const { state } of Object.values(R)) {
    assert.ok(state.deadline.due >= state.received);
    assert.equal(state.jurisdiction, 'us-il');
    assert.ok(JSON.stringify(state).length < 30000, 'fits in a Jira entity property');
  }
  const letter = R['letter-6'].state;
  // Received 5 business days before Mon 21 Dec 2026 → Mon 14 Dec; due 5 business days later → Mon 21 Dec.
  assert.equal(letter.received, '2026-12-14');
  assert.equal(letter.deadline.due, '2026-12-21');
});

test('clerk edits survive re-preparation; model asks must quote the request', () => {
  const s = R['speed-locations'];
  const prev = { ...s.state, asks: s.state.asks.map((a) => ({ ...a, outcome: 'search', edited: true })) };
  const again = prepareRequest({
    request: { key: s.sample.key, summary: s.sample.summary, description: s.sample.description, received: s.state.received },
    settings, sources: room, openAsks: [], previous: prev, today: TODAY,
  });
  assert.equal(again.state.asks[0].outcome, 'search');
  assert.equal(again.state.asks[0].edited, true);
  const text = 'I request 1. the 2024 budget and 2. all emails about snow removal.';
  const ok = verifiedModelAsks(text, { asks: [{ quote: 'the 2024 budget', ask: 'The 2024 budget' }, { quote: 'invented text', ask: 'x' }] });
  assert.equal(ok.length, 1);
  assert.equal(askId(1, 'abc'), askId(1, 'abc'));
});

test('reply renders to Atlassian Document Format', () => {
  const adf = blocksToAdf(R['letter-6'].replyBlocks);
  assert.equal(adf.type, 'doc');
  assert.ok(adf.content.length > 5);
  const link = JSON.stringify(adf).includes('"href":"https://data.cityofchicago.org/d/thvf-6diy"');
  assert.ok(link);
});
