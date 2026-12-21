import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { prepareRequest, askId, verifiedModelAsks, staleLookalikes } from '../src/core/prepare.js';
import { decideOutcome } from '../src/core/outcomes.js';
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
    for (const a of state.asks) openAsks.push({ issueKey: s.key, n: a.n, id: a.id, text: a.text, quote: a.quote, outcome: a.outcome });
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
  assert.match(reply, /\n5\. A list of all red light camera tickets issued since the beginning of the program, including…\n/);
  assert.match(reply, /This is already published: Red Light Camera Locations\.\n   https:\/\/data\.cityofchicago\.org\/d\/thvf-6diy/);
  assert.ok(state.instructions.some((i) => /before denying/.test(i)));
});

test('look-alike requests from different requesters share the work; a different time window does not', () => {
  const b = R['rlc-4am-b'].state.asks[0];
  assert.equal(b.outcome, 'shared');
  assert.equal(b.shared.issueKey, R['rlc-4am-a'].sample.key);
  assert.match(b.shared.reasons.map((r) => r.text).join(' '), /Same intersection: Fullerton & Narragansett/);
  assert.match(b.shared.reasons.map((r) => r.text).join(' '), /Same date: 16 Sep 2019.*Same time: 4:00–4:30 am/);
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

test('model restatements keep the requester\'s anchors; a model cannot clear a broad ask', () => {
  const sample = (k) => samples.find((s) => s.key === k);
  const prep = (key, s, split, openAsks = []) => prepareRequest({
    request: { key, summary: s.summary, description: s.description, received: '2026-12-15' },
    settings, sources: room, openAsks, modelSplit: split, today: TODAY,
  }).state;
  // Real model output (Forge LLM, 21 Dec 2026): the restatements drop the "&" that marks an intersection.
  const a = prep('PRR-2', sample('rlc-4am-a'), { asks: [{ quote: 'RLC video footage: Narragansett & Fullerton on Sept 16, 2019 between 4 am - 4:30 am', ask: 'Red light camera video footage at Narragansett and Fullerton, September 16, 2019, 4:00 to 4:30 am', label: 'Red light camera footage', scope: 'specific' }] });
  assert.equal(a.method, 'model');
  const open = a.asks.map((x) => ({ issueKey: 'PRR-2', n: x.n, id: x.id, text: x.text, quote: x.quote, outcome: x.outcome }));
  const b = prep('PRR-5', sample('rlc-4am-b'), { asks: [{ quote: 'RLC video footage: Fullerton & Narragansett on Sept 16, 2019 between 4 am - 4:30 am', ask: 'Video footage from the Fullerton and Narragansett location on Sept 16, 2019, 4:00 to 4:30 am', label: 'Video footage at Fullerton and Narragansett', scope: 'specific' }] }, open);
  assert.equal(b.asks[0].outcome, 'shared');
  assert.equal(b.asks[0].shared.issueKey, 'PRR-2');
  assert.match(b.asks[0].shared.reasons.map((r) => r.text).join(' '), /Same intersection/);
  // The model called this "specific"; the rule still sees no period and no kind of record.
  const broad = prep('PRR-11', sample('all-fines'), { asks: [{ quote: 'All Red Light Camera and Speed Camera Violation Fines & Records.', ask: 'All red light camera and speed camera violation fines and records', label: 'Red light and speed camera records', scope: 'specific' }] });
  assert.equal(broad.asks[0].outcome, 'clarify');
  assert.match(broad.asks[0].question, /period/);
});

test('a model check of published matches can only make them more careful', () => {
  const run = (key, checks) => {
    const s = samples.find((x) => x.key === key);
    return prepareRequest({
      request: { key, summary: s.summary, description: s.description, received: '2026-12-15' },
      settings, sources: room, openAsks: [], today: TODAY, checks,
    });
  };
  // Without a check, the matcher's verdicts stand and every published or partial match waits for one.
  const first = run('speed-locations');
  assert.equal(first.state.asks[0].outcome, 'published');
  assert.ok(first.pending.some((p) => p.sourceId === '4i42-qv3h'));
  // "answers" keeps the verdict; "partly" turns it into a partial match whose gap the reply explains; "no" drops it.
  const keepIt = run('speed-locations', Object.fromEntries(first.pending.map((p) => [p.key, { verdict: 'answers', note: 'It lists each speed camera with its address.' }])));
  assert.equal(keepIt.state.asks[0].outcome, 'published');
  assert.equal(keepIt.state.asks[0].source.checked, 'answers');
  const gap = 'It does not show whether a camera is still in use.';
  const partly = run('speed-locations', Object.fromEntries(first.pending.map((p) => [p.key, { verdict: 'partly', note: gap }])));
  assert.equal(partly.state.asks[0].outcome, 'search');
  assert.equal(partly.state.asks[0].partial.title, 'Speed Camera Locations');
  assert.match(toText(partly.replyBlocks), new RegExp(gap));
  const no = run('speed-locations', Object.fromEntries(first.pending.map((p) => [p.key, { verdict: 'no', note: 'It does not have these records.' }])));
  assert.equal(no.state.asks[0].outcome, 'search');
  assert.ok(!no.state.asks[0].partial && !no.state.asks[0].source);
  assert.equal(no.pending.length, 0);
});

test('a model\'s summary of the whole letter does not pull every item toward the same source', () => {
  const s = samples.find((x) => x.key === 'letter-6');
  const split = {
    context: 'The requester asks for red light and speed camera program records, including locations, violation counts, fine payment status, and ticket-level details.',
    asks: [
      { quote: 'A list of all red light camera locations', ask: 'A list of all red light camera locations.', label: 'Red light camera locations', scope: 'specific' },
      { quote: "Number of violations by camera per month since camera's installation", ask: 'Number of red light camera violations by camera per month since each camera was installed.', label: 'Red light violations by camera', scope: 'specific' },
      { quote: "Amount of fines paid by camera per month since camera's installation", ask: 'Amount of red light camera fines paid, by camera, per month since each camera was installed.', label: 'Red light fines paid by camera', scope: 'specific' },
      { quote: "Amount of fines levied but not paid by camera per month since camera's installation", ask: 'Amount of red light camera fines levied but not paid, by camera, per month since each camera was installed.', label: 'Red light fines unpaid by camera', scope: 'specific' },
      { quote: 'A list of all red light camera tickets issued since the beginning of the program', ask: "A list of all red light camera tickets issued since the program began, with the cited party's name or vehicle description, date and time, location, fine levied, and whether the fine has been paid.", label: 'Red light camera tickets issued', scope: 'specific' },
      { quote: 'The same data requested above, except for speed camera tickets.', ask: 'The same data as the red light camera ticket list, but for speed camera tickets issued since the program began.', label: 'Speed camera tickets issued', scope: 'specific' },
    ],
  };
  const { state } = prepareRequest({ request: { key: 'PRR-15', summary: s.summary, description: s.description, received: '2026-12-15' }, settings, sources: room, openAsks: [], modelSplit: split, today: TODAY });
  assert.equal(state.method, 'model');
  assert.equal(state.asks[0].outcome, 'published');
  assert.equal(state.asks[0].source.title, 'Red Light Camera Locations');
});

// The first of two look-alikes was prepared before the second existed. The second's arrival prepares it again, so
// both show the shared search, and the second round asks for nothing more.
test('an earlier look-alike is prepared again so both requests show the shared search', () => {
  for (const [first, second] of [['rlc-4am-a', 'rlc-4am-b'], ['pay-a', 'pay-b']]) {
    const A = R[first]; const B = R[second];
    const asRequest = (x) => ({ issueKey: x.sample.key, state: x.state });
    const asksOfB = B.state.asks.map((a) => ({ issueKey: B.sample.key, n: a.n, id: a.id, text: a.text, quote: a.quote, outcome: a.outcome }));
    assert.deepEqual(staleLookalikes(B.state.asks, [asRequest(A), asRequest(R['rlc-3am'])]), [A.sample.key], first);
    const s = A.sample;
    const again = prepareRequest({
      request: { key: s.key, summary: s.summary, description: s.description, received: A.state.received },
      settings, sources: room, openAsks: asksOfB, previous: A.state, today: TODAY, now: `${TODAY}T13:00:00Z`,
    }).state;
    assert.equal(again.asks[0].outcome, 'shared', first);
    assert.equal(again.asks[0].shared.issueKey, B.sample.key, first);
    assert.deepEqual(staleLookalikes(again.asks, [{ issueKey: B.sample.key, state: B.state }]), [], first);
  }
});

test('stopped requests and items a clerk edited or closed are not prepared again for a look-alike', () => {
  const ref = (issueKey, askId) => ({ outcome: 'shared', shared: { issueKey, n: 1, askId } });
  const asks = [ref('X-1', 'a'), ref('X-2', 'b'), ref('X-3', 'c'), ref('X-4', 'd'), ref('X-5', 'e'), ref('X-1', 'a'), { outcome: 'search' }];
  const requests = [
    { issueKey: 'X-1', state: { asks: [{ id: 'a', n: 1, outcome: 'search' }] } },
    { issueKey: 'X-2', state: { asks: [{ id: 'b', n: 1, outcome: 'shared', shared: { issueKey: 'X-9' } }] } },
    { issueKey: 'X-3', state: { stopped: true, asks: [{ id: 'c', n: 1, outcome: 'search' }] } },
    { issueKey: 'X-4', state: { asks: [{ id: 'd', n: 1, outcome: 'search', edited: true }] } },
    { issueKey: 'X-5', state: { asks: [{ id: 'e', n: 1, outcome: 'done' }] } },
  ];
  assert.deepEqual(staleLookalikes(asks, requests), ['X-1']);
});

test('an item shared with another request keeps what is already published', () => {
  const partly = { verdict: 'partly', source: { id: 's1', title: 'Red Light Camera Violations' } };
  const same = { verdict: 'same', issueKey: 'PRR-9', n: 2 };
  const d = decideOutcome({ text: 'Red light violations by camera, 2010 to 2025' }, [partly], [same], { todayYear: 2026 });
  assert.equal(d.outcome, 'shared');
  assert.equal(d.partial, partly);
  assert.match(d.why, /Part is published \(Red Light Camera Violations\)/);
});

test('an item rewritten from the requester\'s answer keeps that wording when the request is prepared again', () => {
  const s0 = R['all-fines'].sample;
  // The model read the original wording as too broad; that reading must not stick to the answered item.
  const modelSplit = { asks: [{ ask: 'All red light and speed camera violation fines and records', quote: 'All Red Light Camera and Speed Camera Violation Fines & Records', label: 'All camera fines and records', scope: 'broad', missing: ['a period', 'the kind of record'] }], context: '' };
  const request = { key: s0.key, summary: s0.summary, description: s0.description, received: '2026-12-14' };
  const first = prepareRequest({ request, settings, modelSplit, sources: room, openAsks: [], today: TODAY, now: `${TODAY}T12:00:00Z` }).state;
  const broad = first.asks[0];
  assert.equal(first.method, 'model');
  assert.equal(broad.outcome, 'clarify');
  const answered = 'Red light and speed camera fines paid in 2024, totals by month';
  const previous = { ...first, asks: [{ ...broad, text: answered, outcome: 'search', question: null, clarifiedFrom: broad.text, clarifiedOn: '2026-12-20' }] };
  const again = prepareRequest({ request, settings, modelSplit, sources: room, openAsks: [], previous, today: TODAY, now: `${TODAY}T14:00:00Z` }).state.asks[0];
  assert.equal(again.text, answered);
  assert.notEqual(again.outcome, 'clarify');
  assert.equal(again.clarifiedFrom, broad.text);
  assert.equal(again.quote, broad.quote, 'the requester\'s original words stay as the quote');
});
