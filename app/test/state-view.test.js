import test from 'node:test';
import assert from 'node:assert/strict';
import { stageOf, awaitingClarification, indexState, fitState, sameRecordsGroup, earliestDue } from '../src/core/state.js';
import { panelView, daysPhrase, toneFor, localDay, todayRow } from '../src/core/view.js';
import { textToAdf, adfToText, blocksToAdf } from '../src/core/adf.js';
import { gapSentence, reasonClause, extensionNotice, toText } from '../src/core/letters.js';
import { pageToSource, datasetPageBody } from '../src/forge/confluence.js';

const ask = (n, outcome, extra = {}) => ({ id: `a${n}`, n, text: `Item ${n}`, quote: `item ${n}`, outcome, why: '', ...extra });
const base = (asks, extra = {}) => ({
  version: 1, jurisdiction: 'us-il', received: '2026-12-14', receivedSource: 'created', events: [], asks,
  deadline: { due: '2026-12-21', state: 'running', steps: [] }, sent: [], links: [], ...extra,
});

test('stage follows the request through reply, clarification, search and answer', () => {
  assert.equal(stageOf(null), 'new');
  assert.equal(stageOf(base([ask(1, 'search')])), 'ready'); // nothing sent yet: the reply is ready
  assert.equal(stageOf(base([ask(1, 'done')])), 'answered');
  const sent = [{ at: '2026-12-15T15:00:00Z', kind: 'reply', items: [1] }];
  assert.equal(stageOf(base([ask(1, 'search')], { sent })), 'searching');
  assert.equal(stageOf(base([ask(1, 'shared')], { sent })), 'searching');
  assert.equal(stageOf(base([ask(1, 'done'), ask(2, 'published')], { sent })), 'ready');
  const asked = base([ask(1, 'clarify')], { sent, events: [{ type: 'clarification_requested', date: '2026-12-15' }] });
  assert.equal(stageOf(asked), 'waiting');
  assert.equal(awaitingClarification(asked), true);
  const answered = { ...asked, events: [...asked.events, { type: 'clarification_received', date: '2026-12-15' }] };
  assert.equal(awaitingClarification(answered), false); // same day, but after the question
  assert.equal(stageOf(answered), 'ready');
  const askedAgain = { ...answered, events: [...answered.events, { type: 'clarification_requested', date: '2026-12-15' }] };
  assert.equal(awaitingClarification(askedAgain), true);
  assert.equal(stageOf({ ...asked, stopped: true }), 'stopped');
});

test('the JQL index lists open outcomes and never leaves a field empty', () => {
  const s = base([ask(1, 'published'), ask(2, 'search'), ask(3, 'done')], { links: ['PRR-8'] });
  assert.deepEqual(indexState(s), { stage: 'ready', outcomes: ['published', 'search'], due: '2026-12-21', items: 3, shares: ['PRR-8'] });
  assert.deepEqual(indexState(base([ask(1, 'done')])).outcomes, ['none']);
  assert.deepEqual(indexState(base([ask(1, 'done')])).shares, ['none']);
});

test('a large state is trimmed to fit a Jira issue property, least useful detail first', () => {
  const reasons = Array.from({ length: 6 }, (_, i) => ({ kind: 'wording', text: `reason ${i} ${'x'.repeat(200)}` }));
  const asks = Array.from({ length: 30 }, (_, i) => ask(i + 1, 'search', {
    text: 'y'.repeat(900), quote: 'z'.repeat(900),
    related: [{ kind: 'source', title: 'S', reasons }],
    partial: { title: 'P', reasons },
  }));
  const big = base(asks);
  assert.ok(JSON.stringify(big).length > 30000);
  const fit = fitState(big, 30000);
  assert.ok(Buffer.byteLength(JSON.stringify(fit)) <= 30000);
  assert.equal(fit.asks.length, 30); // every item kept; detail trimmed
  assert.equal(fit.asks[0].related, undefined);
  assert.ok(!fit.truncated);
  const huge = base(Array.from({ length: 120 }, (_, i) => ask(i + 1, 'search', { text: 'y'.repeat(900), quote: 'z'.repeat(900) })));
  const fitHuge = fitState(huge, 30000);
  assert.ok(Buffer.byteLength(JSON.stringify(fitHuge)) <= 30000);
  assert.equal(fitHuge.truncated.total, 120);
  assert.equal(fitHuge.truncated.kept, fitHuge.asks.length);
  assert.equal(fitState(base([ask(1, 'search')])).asks[0].text, 'Item 1'); // small states are untouched
});

test('a shared search groups every request that points at the same records, earliest due first', () => {
  const open = [
    { issueKey: 'PRR-2', state: base([ask(1, 'search')], { deadline: { due: '2026-12-21' } }) },
    { issueKey: 'PRR-5', state: base([ask(1, 'shared', { shared: { issueKey: 'PRR-2', askId: 'a1' } })], { deadline: { due: '2026-12-22' } }) },
    { issueKey: 'PRR-9', state: base([ask(1, 'shared', { shared: { issueKey: 'PRR-5', askId: 'a1' } })], { deadline: { due: '2026-12-18' } }) },
    { issueKey: 'PRR-7', state: base([ask(1, 'search')], { deadline: { due: '2026-12-17' } }) },
  ];
  const group = sameRecordsGroup('PRR-2', 'a1', open);
  assert.deepEqual(group.map((g) => g.issueKey), ['PRR-9', 'PRR-2', 'PRR-5']);
  assert.equal(earliestDue(group), '2026-12-18');
  assert.deepEqual(sameRecordsGroup('PRR-7', 'a1', open).map((g) => g.issueKey), ['PRR-7']);
});

test('days and tones read the way a clerk says them', () => {
  assert.equal(daysPhrase(0), 'Due today');
  assert.equal(daysPhrase(1), '1 business day left');
  assert.equal(daysPhrase(-2), '2 business days overdue');
  assert.equal(daysPhrase(3, 'calendar'), '3 days left');
  assert.equal(toneFor(-1), 'removed');
  assert.equal(toneFor(2), 'moved');
  assert.equal(toneFor(6), 'default');
  // 03:31 UTC on 21 Dec is still 20 Dec in Chicago.
  assert.equal(localDay('2026-12-21T03:31:21Z', 'America/Chicago'), '2026-12-20');
  assert.equal(localDay('2026-12-21T03:31:21Z', 'UTC'), '2026-12-21');
});

test('the panel view carries the due date, steps, items and reply', () => {
  const state = base([
    ask(1, 'published', { label: 'Speed camera locations', source: { title: 'Speed Camera Locations', url: 'https://data.cityofchicago.org/d/4i42-qv3h', verdict: 'published', checked: 'answers', reasons: [{ kind: 'columns', text: 'Has the fields asked for: LOCATION' }] } }),
    ask(2, 'search', { clarifiedFrom: 'All emails', clarifiedOn: '2026-12-16' }),
  ], {
    deadline: { due: '2026-12-21', state: 'running', steps: [{ text: 'Received Mon 14 Dec 2026.' }, { text: '5 business days after receipt → Mon 21 Dec 2026.', citation: '5 ILCS 140/3(d)' }] },
    sent: [{ at: '2026-12-16T03:00:00Z', kind: 'reply', items: [1, 2] }],
  });
  const v = panelView({ issue: { key: 'PRR-1', summary: 'Speed cameras', duedate: '2026-12-21' }, state, settings: { office: 'City Records Office', timezone: 'America/Chicago', closures: [] }, today: '2026-12-17' });
  assert.equal(v.due.label, 'Due Mon 21 Dec 2026');
  assert.equal(v.due.note, '2 business days left');
  assert.equal(v.due.fieldDiffers, false);
  assert.equal(v.steps[1].citation, '5 ILCS 140/3(d)');
  assert.equal(v.items[0].title, 'Speed camera locations');
  assert.equal(v.items[0].source.checked, 'answers');
  assert.deepEqual(v.items[0].source.reasons, ['Has the fields asked for: LOCATION']);
  assert.equal(v.items[1].clarified.from, 'All emails');
  assert.equal(v.sent[0].label, 'Tue 15 Dec 2026'); // sent at 9 pm in Chicago
  assert.match(v.reply.text, /This is already published: Speed Camera Locations\.\n   https:\/\/data\.cityofchicago\.org\/d\/4i42-qv3h/);
  assert.equal(v.reply.text.split('Speed Camera Locations').length - 1, 1, 'the source title is written once');
  assert.match(v.reply.text, /City Records Office/);
  assert.equal(v.stage, 'ready');
  const row = todayRow({ issue: { key: 'PRR-1', summary: 'Speed cameras' }, state, settings: { closures: [] }, today: '2026-12-17' });
  assert.equal(row.daysLabel, '2 business days left');
  assert.equal(row.stageLabel, 'Reply ready');
});

test('plain text becomes Atlassian Document Format and back', () => {
  const adf = textToAdf('Hello,\n\nSee https://data.cityofchicago.org/d/hhkd-xvj4 for the data.\nSecond line.\n\nKind regards,\nOffice');
  assert.equal(adf.type, 'doc');
  assert.equal(adf.content.length, 3);
  const link = adf.content[1].content.find((n) => n.marks?.some((m) => m.type === 'link'));
  assert.equal(link.marks[0].attrs.href, 'https://data.cityofchicago.org/d/hhkd-xvj4');
  assert.ok(adf.content[1].content.some((n) => n.type === 'hardBreak'));
  const back = adfToText(adf);
  assert.match(back, /Hello,/);
  assert.match(back, /hhkd-xvj4/);
  const items = blocksToAdf([{ type: 'item', n: 1, title: 'Locations', lines: ['Published.'], links: [{ title: 'Speed Camera Locations', url: 'https://x.test/a' }] }]);
  assert.ok(JSON.stringify(items).includes('"href":"https://x.test/a"'));
  // A sentence that names a source links the title in place, so the comment does not repeat it.
  const named = blocksToAdf([{ type: 'item', n: 1, title: 'Locations', lines: [{ text: 'This is already published: Speed Camera Locations.', link: { title: 'Speed Camera Locations', url: 'https://x.test/a' } }] }]);
  const bullet = named.content[1].content[0].content[0].content;
  assert.deepEqual(bullet.map((n) => n.text), ['This is already published: ', 'Speed Camera Locations', '.']);
  assert.equal(bullet[1].marks[0].attrs.href, 'https://x.test/a');
  assert.equal(JSON.stringify(named).split('Speed Camera Locations').length - 1, 1);
});

test('a model\'s phrase about what a source lacks becomes one plain sentence', () => {
  assert.equal(gapSentence('fine amounts or payment status'), 'It does not include fine amounts or payment status.');
  assert.equal(gapSentence('It does not have a split by speed band.'), 'It does not include a split by speed band.');
  assert.equal(gapSentence('individual ticket details, fine amounts, payment status, cited party name'), 'It does not include individual ticket details, fine amounts, payment status or cited party name.');
  assert.equal(gapSentence('totals by month, and by camera'), 'It does not include totals by month, and by camera.');
  assert.equal(gapSentence('records before July 1, 2014'), 'It does not include records before July 1, 2014.');
  assert.equal(gapSentence(gapSentence('fine amounts, payment status')), 'It does not include fine amounts or payment status.'); // safe to apply twice
  assert.equal(gapSentence('"Speed band breakdown"'), 'It does not include speed band breakdown.');
  assert.equal(gapSentence(''), '');
});

test('a reading-room page reads back as the source it was written from', () => {
  const src = {
    title: 'Speed Camera Violations',
    description: 'This dataset reflects the daily volume of violations that have occurred in Children’s Safety Zones for each camera.',
    coverage: { label: 'from July 1, 2014 until present' },
    columns: [{ name: 'CAMERA ID' }, { name: 'VIOLATION DATE' }, 'VIOLATIONS'],
    url: 'https://data.cityofchicago.org/d/hhkd-xvj4',
    publisher: 'City of Chicago',
  };
  const html = datasetPageBody(src).replace(/’/g, '&rsquo;');
  const back = pageToSource({ id: '123', title: 'Speed Camera Violations', body: { storage: { value: html } }, webUrl: 'https://wiki.test/p/123' });
  assert.equal(back.id, 'page-123');
  assert.equal(back.kind, 'dataset');
  assert.equal(back.url, 'https://data.cityofchicago.org/d/hhkd-xvj4');
  assert.equal(back.pageUrl, 'https://wiki.test/p/123');
  assert.deepEqual(back.columns, ['CAMERA ID', 'VIOLATION DATE', 'VIOLATIONS']);
  assert.match(back.description, /Children's Safety Zones/); // entity decoded
  assert.match(back.description, /from July 1, 2014 until present/); // coverage kept for the period check
  assert.doesNotMatch(back.description, /Disclaimer|About this page|Published by/);
  // A page someone wrote by hand, with no "Where" line, is a page source pointing at itself.
  const hand = pageToSource({ id: '9', title: 'Council minutes 2025', body: { storage: { value: '<p>Minutes of every council meeting in 2025.</p>' } }, webUrl: 'https://wiki.test/p/9' });
  assert.equal(hand.kind, 'page');
  assert.equal(hand.url, 'https://wiki.test/p/9');
});

test('searches shared across open requests are grouped, due by the earliest request', async () => {
  const { sharedGroups } = await import('../src/core/view.js');
  const ask = (id, n, outcome, shared, extra = {}) => ({ id, n, outcome, text: `item ${id}`, ...(shared ? { shared } : {}), ...extra });
  const req = (issueKey, created, due, asks, extra = {}) => ({ issueKey, created, state: { asks, deadline: { due }, ...extra } });
  const requests = [
    req('PRR-3', '2026-12-01', '2026-12-21', [ask('a', 1, 'search', { issueKey: 'PRR-8', askId: 'b' }, { label: 'Ticket payments by payment method' })]),
    req('PRR-8', '2026-12-03', '2026-12-23', [ask('b', 1, 'shared', { issueKey: 'PRR-3', askId: 'a' })]),
    req('PRR-20', '2026-12-05', '2026-12-28', [ask('c', 1, 'shared', { issueKey: 'PRR-8', askId: 'b' })]), // joins through PRR-8
    req('PRR-2', '2026-12-01', '2026-12-21', [ask('d', 1, 'search', null, { searchTask: 'PRR-14' })]),
    req('PRR-5', '2026-12-02', '2026-12-22', [ask('e', 1, 'shared', { issueKey: 'PRR-2', askId: 'd' }, { searchTask: 'PRR-14' })]),
    req('PRR-6', '2026-12-02', '2026-12-22', [ask('f', 1, 'shared', { issueKey: 'PRR-9', askId: 'x' })]), // PRR-9 is closed
    req('PRR-7', '2026-12-02', '2026-12-22', [ask('g', 1, 'shared', { issueKey: 'PRR-3', askId: 'a' })], { stopped: true }),
    req('PRR-12', '2026-12-02', '2026-12-22', [ask('h', 1, 'done', { issueKey: 'PRR-3', askId: 'a' })]),
  ];
  const groups = sharedGroups(requests);
  assert.equal(groups.length, 2);
  const pay = groups.find((g) => g.waiting.includes('PRR-3'));
  assert.deepEqual(pay.waiting, ['PRR-3', 'PRR-8', 'PRR-20']);
  assert.equal(pay.due, '2026-12-21');
  assert.equal(pay.label, 'Ticket payments by payment method');
  assert.equal(pay.task, null);
  assert.equal(groups.find((g) => g.waiting.includes('PRR-2')).task, 'PRR-14');
});

test('an answered request shows whether it was answered on time, and cannot be extended', async () => {
  const { panelView } = await import('../src/core/view.js');
  const state = {
    version: 3, jurisdiction: 'us-il', received: '2026-12-14', events: [],
    deadline: { due: '2026-12-21', state: 'running', steps: [] },
    asks: [{ id: 'a', n: 1, outcome: 'done', text: 'Speed camera locations' }],
    sent: [{ at: '2026-12-18T15:00:00Z', kind: 'reply', items: [1] }],
  };
  const v = panelView({ issue: { key: 'PRR-12', summary: 'Speed camera locations' }, state, settings: { timezone: 'America/Chicago' }, today: '2026-12-20' });
  assert.equal(v.stage, 'answered');
  assert.equal(v.due.note, 'Answered on time');
  assert.equal(v.due.tone, 'success');
  assert.equal(v.canExtend, false);
  const late = panelView({ issue: { key: 'PRR-12' }, state: { ...state, sent: [{ at: '2026-12-23T15:00:00Z', kind: 'reply' }] }, settings: { timezone: 'America/Chicago' }, today: '2026-12-24' });
  assert.equal(late.due.note, 'Answered late');
  // The Today list says the same instead of counting down a clock that no longer runs.
  const row = todayRow({ issue: { key: 'PRR-12', summary: 'Speed camera locations' }, state, settings: { timezone: 'America/Chicago' }, today: '2026-12-21' });
  assert.equal(row.daysLabel, 'Answered on time');
  assert.equal(row.tone, 'success');
});

test('an extension reason reads as part of the sentence, as typed or not', () => {
  assert.equal(reasonClause('The records are stored at another location.'), 'the records are stored at another location');
  assert.equal(reasonClause('because of the volume of records requested'), 'of the volume of records requested');
  assert.equal(reasonClause('Chicago Police Department files are held off site.'), 'Chicago Police Department files are held off site');
  assert.equal(reasonClause('FOIA staff are on leave'), 'FOIA staff are on leave');
  const rule = { extension: { citation: '5 ILCS 140/3(e)-(f)' } };
  const text = toText(extensionNotice({ rule, deadline: { due: '2026-12-30' }, reason: 'The records are stored at another location.', office: 'City Records Office' }));
  assert.match(text, /because the records are stored at another location\. We will respond by Wed 30 Dec 2026 \(5 ILCS 140\/3\(e\)-\(f\)\)\./);
  assert.doesNotMatch(text, /\.\./);
});
