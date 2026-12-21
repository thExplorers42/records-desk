import { test } from 'node:test';
import assert from 'node:assert/strict';
import { splitRequest, quoteAppears } from '../src/core/split.js';

// The asks are real City of Chicago FOIA log wording; the letter around them imitates an AI-drafted request.
const LETTER = `Subject: Public Records Request

Dear Records Custodian,

Pursuant to the Illinois Freedom of Information Act (5 ILCS 140), I hereby request copies of the following public records for the period January 1, 2023 to present:

1. Any building permits, code violations and records of underground storage tanks at 3601 N. Halsted St.
2. Bid tabulation and awarded contract for snow removal services, 2024 season, including:
   a) the bid tabulation sheet;
   b) the executed contract.
3) Food inspection reports for restaurants on West Madison Street.
(4) Red light camera violation data for the intersection of Western and Fullerton.

I request that responsive records be provided in electronic format. If any portion of this request is denied, please cite the specific exemption. I am willing to pay fees up to $25; please contact me at jane.doe@example.com or (312) 555-0100 if costs will exceed that amount.

Thank you for your assistance.

Sincerely,
Jane Doe
Example News`;

test('numbered AI-style letter splits into its asks; nested items stay with their parent', () => {
  const r = splitRequest(LETTER);
  assert.equal(r.method, 'list');
  assert.equal(r.asks.length, 4, JSON.stringify(r.asks, null, 1));
  assert.match(r.asks[0].text, /^Any building permits/);
  assert.match(r.asks[1].text, /snow removal.*bid tabulation sheet.*executed contract/);
  assert.match(r.asks[3].text, /Western and Fullerton/);
  assert.match(r.context, /January 1, 2023 to present/);
  assert.ok(r.instructions.some((s) => /electronic format/.test(s)));
  assert.ok(r.instructions.some((s) => /fees up to \$25/.test(s)));
  assert.ok(!JSON.stringify(r).includes('example.com'), 'contact details are scrubbed');
  assert.ok(!r.asks.some((a) => /Jane Doe|Example News/.test(a.text)), 'signature is not an ask');
});

test('a short single request is one ask', () => {
  const r = splitRequest('copy of building permit info for Starbuck\'s at 630 n. Wabash Ave.');
  assert.equal(r.asks.length, 1);
  assert.match(r.asks[0].text, /630 n\. Wabash/);
});

test('prose with semicolons splits after the colon', () => {
  const r = splitRequest('I am requesting the following: payroll and salary records for all Department of Water Management employees; email logs for the Commissioner from December 1, 2023 through March 1, 2024; and the 2024 departmental budget.');
  assert.equal(r.method, 'prose');
  assert.equal(r.asks.length, 3, JSON.stringify(r.asks));
  assert.match(r.asks[1].text, /email logs for the Commissioner/i);
});

test('bulleted lists work too', () => {
  const r = splitRequest(`Please provide:\n- 311 service requests for 1200 W Madison St in 2022\n- tree trimming requests for the same address\n\nThanks`);
  assert.equal(r.asks.length, 2);
});

test('quoteAppears ignores whitespace and punctuation differences', () => {
  assert.ok(quoteAppears(LETTER, 'Bid tabulation and awarded contract for snow removal services 2024 season'));
  assert.ok(!quoteAppears(LETTER, 'police overtime records'));
});
