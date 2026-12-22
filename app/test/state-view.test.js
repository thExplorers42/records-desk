import test from 'node:test';
import assert from 'node:assert/strict';
import { stageOf, awaitingClarification, indexState, fitState, sameRecordsGroup, searchChoice, earliestDue, replyKind } from '../src/core/state.js';
import { panelView, daysPhrase, toneFor, localDay, todayRow, stageLabel, dueWorkSummary } from '../src/core/view.js';
import { summaryLine, outcomeLabelOf } from '../src/core/outcomes.js';
import { preparedNote } from '../src/core/letters.js';
import { textToAdf, adfToText, blocksToAdf } from '../src/core/adf.js';
import { gapSentence, reasonClause, extensionNotice, noRecordsNotice, toText } from '../src/core/letters.js';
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
  assert.equal(row.stageLabel, 'Partial answer ready'); // item 1 is answered with a link; item 2 still needs a search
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


test('the no-records reply says only that nothing was found, and names what is already published', () => {
  const a = { n: 2, label: 'Inspection reports for the Pratt Avenue bridge' };
  const text = toText(noRecordsNotice({ ask: a, office: 'City Records Office' }));
  assert.match(text, /We searched for the records in item 2 of your request \(.*Pratt Avenue bridge.*\) and did not find any\./);
  assert.doesNotMatch(text, /attached|ready|published|den(y|ied)|exempt/i);
  assert.match(text, /Kind regards,\nCity Records Office$/);
  const part = toText(noRecordsNotice({ ask: a, partial: { title: 'Bridge inspections 2025', url: 'https://example.org/b' } }));
  assert.match(part, /did not find any beyond what is already published\./);
  assert.match(part, /Bridge inspections 2025\.\n   https:\/\/example\.org\/b/);
});

test('a reply is only called an answer when it answers every item', () => {
  const part = { title: 'Red Light Camera Violations', url: 'https://data.cityofchicago.org/d/spqx-js37', reasons: [] };
  assert.equal(replyKind(base([ask(1, 'published'), ask(2, 'done')])), 'answer');
  assert.equal(replyKind(base([ask(1, 'published'), ask(2, 'search')])), 'partial');
  assert.equal(replyKind(base([ask(1, 'search', { partial: part })])), 'partial');
  assert.equal(replyKind(base([ask(1, 'shared', { partial: part })])), 'partial');
  assert.equal(replyKind(base([ask(1, 'search'), ask(2, 'shared')])), 'acknowledgement');
  assert.equal(replyKind(base([ask(1, 'search'), ask(2, 'clarify')])), 'acknowledgement');
  assert.equal(replyKind(base([ask(1, 'clarify')])), 'question');
  assert.equal(replyKind(base([ask(1, 'done')])), null);
  assert.equal(stageLabel(base([ask(1, 'published')])), 'Answer ready');
  assert.equal(stageLabel(base([ask(1, 'search')])), 'Acknowledgement ready');
  assert.equal(stageLabel(base([ask(1, 'clarify')])), 'Question ready');
  assert.equal(stageLabel(base([ask(1, 'search')], { sent: [{ at: '2026-12-15T15:00:00Z', kind: 'reply', items: [1] }] })), 'Searching');
});

test('the six-item letter is summarised as on production: 1 published, 1 partly published, 4 to search', () => {
  const part = (title) => ({ partial: { title, url: 'https://x.test', reasons: [] } });
  const asks = [ask(1, 'published'), ask(2, 'search', part('Red Light Camera Violations')), ask(3, 'search'), ask(4, 'search'), ask(5, 'search'), ask(6, 'search')];
  assert.equal(summaryLine(asks), '6 items: 1 already published, 1 partly published, 4 need a search');
  assert.equal(outcomeLabelOf(asks[1]), 'Partly published');
  assert.equal(outcomeLabelOf(asks[2]), 'Search');
  const note = toText(preparedNote({ deadline: { due: '2026-12-29', steps: [] }, rule: { shortName: 'Illinois FOIA' }, asks }));
  assert.match(note, /6 items: 1 already published, 1 partly published, 4 need a search\./);
  const v = panelView({ issue: { key: 'PRR-9', summary: 'Red light and speed camera data' }, state: base(asks, { received: '2026-12-21', deadline: { due: '2026-12-29', state: 'running', steps: [] } }), settings: { closures: [] }, today: '2026-12-21' });
  assert.equal(v.stageLabel, 'Partial answer ready');
  assert.equal(v.summaryLine, '6 items: 1 already published, 1 partly published, 4 need a search');
  assert.equal(v.items[1].outcomeLabel, 'Partly published');
  assert.match(v.nextStep, /^The reply links what is already published\. 5 items still need a search by the due date, or an extension notice\.$/);
});

test('due today with records to find: answer or extend today; overdue: no extension offered', () => {
  const s = base([ask(1, 'search')], { received: '2026-12-14', deadline: { due: '2026-12-21', state: 'running', steps: [] } });
  const today = todayRow({ issue: { key: 'PRR-2', summary: 'x' }, state: s, settings: { closures: [] }, today: '2026-12-21' });
  assert.equal(today.actToday, true);
  assert.equal(today.canExtend, true);
  assert.equal(today.stageLabel, 'Acknowledgement ready');
  const v = panelView({ issue: { key: 'PRR-2', summary: 'x' }, state: s, settings: { closures: [] }, today: '2026-12-21' });
  assert.match(v.nextStep, /^Due today\. Nothing in this request is published yet: the reply acknowledges it and says when you will respond\. 1 item still needs a search by the due date, or an extension notice\.$/);
  const late = panelView({ issue: { key: 'PRR-2', summary: 'x' }, state: s, settings: { closures: [] }, today: '2026-12-22' });
  assert.equal(late.nextStep, 'This request is overdue. Nothing in this request is published yet: the reply acknowledges it and says when you will respond. 1 item still needs a search.');
  assert.doesNotMatch(late.nextStep, /extension|by the due date/);
  assert.equal(v.canExtend, true);
  assert.equal(late.canExtend, false, 'Illinois: no extension notice once the original due date has passed');
  const answer = todayRow({ issue: { key: 'PRR-3', summary: 'x' }, state: base([ask(1, 'published')], { deadline: { due: '2026-12-21', state: 'running', steps: [] } }), settings: { closures: [] }, today: '2026-12-21' });
  assert.equal(answer.actToday, false);
  assert.equal(answer.replyKind, 'answer');
});

test('the Rovo and MCP summary never counts an acknowledgement as an answer', () => {
  const rows = [{ kind: 'answer', daysLeft: 3 }, { kind: 'partial', daysLeft: 0, actToday: true }, { kind: 'acknowledgement', daysLeft: -1 }, { kind: null, daysLeft: 2 }];
  const text = dueWorkSummary(rows, 5, 1);
  assert.equal(text, '4 requests are due within 5 business days. 1 is overdue. 1 is due today with records still to find: answer it or send the extension notice today. 1 can be answered in full now with published records. 1 has only a partial answer or an acknowledgement ready: its searches still have to be done by the due date. 1 answered request is not counted: every item has its answer, so it can be resolved in Jira.');
  assert.equal(dueWorkSummary([{ kind: 'acknowledgement', daysLeft: 4 }], 5), '1 request is due within 5 business days. None can be answered in full yet. 1 has only a partial answer or an acknowledgement ready: its searches still have to be done by the due date.');
});

test('starting a search picks the item other requests share, asks when unclear, and never starts one twice', () => {
  const ask = (n, outcome, extra = {}) => ({ id: `a${n}`, n, text: `item ${n}`, label: `Item ${n}`, outcome, ...extra });
  const st = (asks, due) => ({ asks, deadline: { due } });
  const one = st([ask(1, 'published'), ask(2, 'search'), ask(3, 'search')], '2026-12-29');
  const two = st([ask(1, 'shared', { shared: { issueKey: 'A-1', askId: 'a2' } })], '2026-12-24');
  const open = [{ issueKey: 'A-1', state: one }, { issueKey: 'A-2', state: two }];
  const pick = searchChoice('A-1', one, open);
  assert.equal(pick.ask.n, 2);
  assert.deepEqual(pick.group.map((g) => g.issueKey), ['A-2', 'A-1']);
  assert.match(searchChoice('A-1', one, [open[0]]).message, /Which item of A-1\? 2\. Item 2; 3\. Item 3/);
  assert.match(searchChoice('A-1', one, open, 1).message, /does not need a search/);
  assert.match(searchChoice('A-1', one, open, 9).message, /has no item 9/);
  two.asks[0].searchTask = 'A-9';
  assert.match(searchChoice('A-2', two, open).message, /already started: A-9/);
});
