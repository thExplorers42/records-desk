// Jira platform calls used by Records Desk.

import { route } from '@forge/api';
import { kvs } from '@forge/kvs';
import { jira, jiraRaw, isMissing, ApiError } from './api.js';

export const STATE_KEY = 'records-desk';
export const SEARCH_KEY = 'records-desk-search';
export const PROJECT_FLAG = 'records-desk-project';
export const SEARCH_LABEL = 'records-desk-search';

export const REQUEST_FIELDS = ['summary', 'description', 'created', 'project', 'issuetype', 'status', 'duedate', 'reporter', 'labels', 'issuelinks', 'parent', 'attachment'];

export async function getIssue(key, { who = 'app', fields = REQUEST_FIELDS, properties = [STATE_KEY, SEARCH_KEY] } = {}) {
  const f = fields.join(',');
  const p = properties.join(',');
  return jira(who, route`/rest/api/3/issue/${key}?fields=${f}&properties=${p}`, { what: `Read ${key}` });
}

/** False when the issue was deleted (or never existed). */
export async function issueExists(key) {
  const r = await jira('app', route`/rest/api/3/issue/${key}?fields=summary`, { what: `Read ${key}`, allow: [404] });
  return !isMissing(r);
}

export async function setIssueProperty(key, propertyKey, value, who = 'app') {
  return jira(who, route`/rest/api/3/issue/${key}/properties/${propertyKey}`, { method: 'PUT', body: value, what: `Save ${propertyKey} on ${key}` });
}

export async function deleteIssueProperty(key, propertyKey, who = 'app') {
  return jira(who, route`/rest/api/3/issue/${key}/properties/${propertyKey}`, { method: 'DELETE', what: `Remove ${propertyKey} from ${key}`, allow: [404] });
}

/** Set Jira's own Due date field. Falls back to screen override (apps only) when the field is not on the edit screen. */
export async function setDueDate(key, iso) {
  const body = { fields: { duedate: iso } };
  try {
    await jira('app', route`/rest/api/3/issue/${key}?notifyUsers=false`, { method: 'PUT', body, what: `Set due date on ${key}` });
    return { ok: true };
  } catch (e) {
    if (e instanceof ApiError && e.status === 400) {
      try {
        await jira('app', route`/rest/api/3/issue/${key}?notifyUsers=false&overrideScreenSecurity=true`, { method: 'PUT', body, what: `Set due date on ${key}` });
        return { ok: true, override: true };
      } catch (e2) {
        return { ok: false, error: String(e2.message || e2) };
      }
    }
    return { ok: false, error: String(e.message || e) };
  }
}

/** Comment on an issue. Internal notes are visible to agents only (JSM `sd.public.comment`). */
export async function addComment(key, adf, { internal = true, who = 'app' } = {}) {
  return jira(who, route`/rest/api/3/issue/${key}/comment`, {
    method: 'POST',
    body: { body: adf, properties: [{ key: 'sd.public.comment', value: { internal } }] },
    what: `Comment on ${key}`,
  });
}

export async function getComments(key, { who = 'app', max = 50 } = {}) {
  const r = await jira(who, route`/rest/api/3/issue/${key}/comment?orderBy=-created&maxResults=${max}&expand=properties`, { what: `Read comments on ${key}` });
  return r?.comments || [];
}

export async function getComment(key, id, who = 'app') {
  return jira(who, route`/rest/api/3/issue/${key}/comment/${id}?expand=properties`, { what: `Read comment ${id}`, allow: [404] });
}

/** JQL search (enhanced search API). Returns all pages up to `limit` issues. */
export async function searchIssues(jql, { fields = ['summary'], properties = [], limit = 100, who = 'app' } = {}) {
  const out = [];
  let nextPageToken;
  do {
    const body = { jql, fields, properties, maxResults: Math.min(100, limit - out.length) };
    if (nextPageToken) body.nextPageToken = nextPageToken;
    const r = await jira(who, route`/rest/api/3/search/jql`, { method: 'POST', body, what: 'Search requests' });
    out.push(...(r?.issues || []));
    nextPageToken = r?.isLast === false ? r.nextPageToken : null;
  } while (nextPageToken && out.length < limit);
  return out;
}

export async function createIssue(fields, { who = 'app', properties } = {}) {
  const body = { fields };
  if (properties) body.properties = properties;
  return jira(who, route`/rest/api/3/issue`, { method: 'POST', body, what: 'Create issue' });
}

export async function getTransitions(key, who = 'app') {
  const r = await jira(who, route`/rest/api/3/issue/${key}/transitions`, { what: `Read transitions of ${key}` });
  return r?.transitions || [];
}

export async function transitionIssue(key, transitionId, who = 'app') {
  return jira(who, route`/rest/api/3/issue/${key}/transitions`, { method: 'POST', body: { transition: { id: transitionId } }, what: `Move ${key}` });
}

/** Move to the first transition whose target status category matches (e.g. 'done'), or whose name matches. */
export async function transitionTo(key, { category, names = [] }, who = 'app') {
  const ts = await getTransitions(key, who);
  const want = names.map((n) => n.toLowerCase());
  const t = ts.find((x) => want.includes(String(x.to?.name || '').toLowerCase()))
    || (category ? ts.find((x) => x.to?.statusCategory?.key === category) : null);
  if (!t) return null;
  await transitionIssue(key, t.id, who);
  return t.to?.name || t.name;
}

// ---- Links -------------------------------------------------------------------------------------------------

const LINK_TYPE = { name: 'Shares records', inward: 'shares records with', outward: 'shares records with' };

/** The link type for "same records" links: our own if it exists or can be created, else Relates. */
export async function sharedLinkType() {
  const cached = await kvs.get('linkType');
  if (cached) return cached;
  const all = await jira('app', route`/rest/api/3/issueLinkType`, { what: 'Read link types' });
  const types = all?.issueLinkTypes || [];
  let t = types.find((x) => x.name === LINK_TYPE.name);
  if (!t) {
    try {
      t = await jira('app', route`/rest/api/3/issueLinkType`, { method: 'POST', body: LINK_TYPE, what: 'Create link type' });
    } catch (e) {
      console.warn('records-desk: could not create link type, using Relates', String(e.message || e));
      t = types.find((x) => x.name === 'Relates') || types[0];
    }
  }
  const name = t?.name || 'Relates';
  await kvs.set('linkType', name);
  return name;
}

export function linkedKeys(issue, typeName) {
  const out = new Set();
  for (const l of issue?.fields?.issuelinks || []) {
    if (typeName && l.type?.name !== typeName) continue;
    if (l.inwardIssue?.key) out.add(l.inwardIssue.key);
    if (l.outwardIssue?.key) out.add(l.outwardIssue.key);
  }
  return out;
}

export async function linkIssues(fromKey, toKey, typeName, who = 'app') {
  return jira(who, route`/rest/api/3/issueLink`, {
    method: 'POST',
    body: { type: { name: typeName }, inwardIssue: { key: fromKey }, outwardIssue: { key: toKey } },
    what: `Link ${fromKey} and ${toKey}`,
  });
}

// ---- Projects ------------------------------------------------------------------------------------------------

export async function getProject(keyOrId, who = 'app') {
  return jira(who, route`/rest/api/3/project/${keyOrId}?expand=issueTypes`, { what: `Read project ${keyOrId}` });
}

export async function setProjectProperty(keyOrId, propertyKey, value, who = 'user') {
  return jira(who, route`/rest/api/3/project/${keyOrId}/properties/${propertyKey}`, { method: 'PUT', body: value, what: `Save ${propertyKey} on project` });
}

export async function deleteProjectProperty(keyOrId, propertyKey, who = 'user') {
  return jira(who, route`/rest/api/3/project/${keyOrId}/properties/${propertyKey}`, { method: 'DELETE', what: `Remove ${propertyKey} from project`, allow: [404] });
}

/** A standard (non sub-task) issue type for search tasks: "Task" if the project has it. */
export function taskIssueType(project) {
  const types = (project?.issueTypes || []).filter((t) => !t.subtask);
  return types.find((t) => t.name === 'Task') || types.find((t) => /task/i.test(t.name)) || types[0] || null;
}

// ---- Attachments -------------------------------------------------------------------------------------------

export async function downloadAttachment(id, who = 'app') {
  const res = await jiraRaw(who, route`/rest/api/3/attachment/content/${id}?redirect=false`);
  if (res.status === 303 || res.status === 302) {
    throw new ApiError('Download attachment', res.status, 'redirect not followed');
  }
  if (!res.ok) throw new ApiError('Download attachment', res.status, await res.text());
  return Buffer.from(await res.arrayBuffer());
}

export { isMissing };
