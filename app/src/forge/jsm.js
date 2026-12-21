// Jira Service Management calls: service desks, customers, requests and public attachments.

import { route } from '@forge/api';
import { jira, ApiError } from './api.js';

const EXP = { 'X-ExperimentalApi': 'opt-in' };

export async function serviceDeskFor(projectKey) {
  let start = 0;
  for (;;) {
    const r = await jira('app', route`/rest/servicedeskapi/servicedesk?start=${start}&limit=100`, { what: 'Read service desks' });
    const hit = (r?.values || []).find((s) => s.projectKey === projectKey);
    if (hit) return hit;
    if (r?.isLastPage !== false || !r?.values?.length) return null;
    start += r.values.length;
  }
}

export async function requestTypes(serviceDeskId) {
  const r = await jira('app', route`/rest/servicedeskapi/servicedesk/${serviceDeskId}/requesttype?limit=100`, { what: 'Read request types' });
  return r?.values || [];
}

/** Request type for emailed / general requests: prefer one whose name suggests email or a general request. */
export function pickRequestType(types) {
  const by = (re) => types.find((t) => re.test(t.name));
  return by(/email/i) || by(/records|foia|information/i) || by(/request/i) || types[0] || null;
}

/** Find or create a portal customer by email (sample requesters use example.com addresses). */
export async function ensureCustomer(serviceDeskId, email, displayName, who = 'user') {
  const found = await jira(who, route`/rest/servicedeskapi/servicedesk/${serviceDeskId}/customer?query=${email}`, { headers: EXP, what: 'Find customer' }).catch(() => null);
  const hit = (found?.values || []).find((c) => String(c.emailAddress || '').toLowerCase() === email.toLowerCase());
  if (hit) return hit.accountId;
  let accountId;
  try {
    const c = await jira(who, route`/rest/servicedeskapi/customer`, { method: 'POST', body: { email, displayName }, what: 'Create customer' });
    accountId = c?.accountId;
  } catch (e) {
    if (!(e instanceof ApiError) || e.status !== 400) throw e;
    // Exists on the site but not yet in this service desk: look it up through user search.
    const users = await jira(who, route`/rest/api/3/user/search?query=${email}`, { what: 'Find user' }).catch(() => []);
    accountId = (users || []).find((u) => String(u.emailAddress || '').toLowerCase() === email.toLowerCase())?.accountId || users?.[0]?.accountId;
  }
  if (!accountId) throw new Error(`Could not create a customer for ${email}`);
  await jira(who, route`/rest/servicedeskapi/servicedesk/${serviceDeskId}/customer`, { method: 'POST', body: { accountIds: [accountId] }, headers: EXP, what: 'Add customer' }).catch((e) => console.warn('records-desk: add customer', String(e.message || e)));
  return accountId;
}

export async function createRequest({ serviceDeskId, requestTypeId, summary, description, onBehalfOf, who = 'user' }) {
  const body = { serviceDeskId: String(serviceDeskId), requestTypeId: String(requestTypeId), requestFieldValues: { summary, description } };
  if (onBehalfOf) body.raiseOnBehalfOf = onBehalfOf;
  return jira(who, route`/rest/servicedeskapi/request`, { method: 'POST', body, what: 'Create request' });
}

/** Upload files as temporary attachments, then attach them to a request publicly with a comment. */
export async function attachPublicly({ serviceDeskId, issueKey, files, comment, who = 'user' }) {
  let ids = [];
  if (files.length) {
    const form = new FormData();
    for (const f of files) form.append('file', new Blob([f.data], { type: f.mimeType || 'application/octet-stream' }), f.filename);
    const r = await jira(who, route`/rest/servicedeskapi/servicedesk/${serviceDeskId}/attachTemporaryFile`, {
      method: 'POST',
      body: form,
      headers: { ...EXP, 'X-Atlassian-Token': 'no-check' },
      what: 'Upload files',
    });
    ids = (r?.temporaryAttachments || []).map((t) => t.temporaryAttachmentId);
  }
  if (ids.length) {
    return jira(who, route`/rest/servicedeskapi/request/${issueKey}/attachment`, {
      method: 'POST',
      body: { temporaryAttachmentIds: ids, public: true, additionalComment: { body: comment } },
      headers: EXP,
      what: `Attach files to ${issueKey}`,
    });
  }
  return jira(who, route`/rest/servicedeskapi/request/${issueKey}/comment`, { method: 'POST', body: { body: comment, public: true }, what: `Reply on ${issueKey}` });
}
