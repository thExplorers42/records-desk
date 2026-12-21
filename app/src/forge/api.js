// Thin REST helpers for Jira, Jira Service Management and Confluence.
// `who` is 'app' (the Records Desk app user: automatic, reversible work) or 'user' (the clerk: anything a
// requester will see, so it carries the clerk's name and permissions).

import { asApp, asUser } from '@forge/api';
import { AsyncLocalStorage } from 'node:async_hooks';

// Development harness only: run calls that normally act as the clerk as the app user instead (no user context in a
// web trigger). Scoped to one async call chain, so it can never leak into a real user's request.
const actor = new AsyncLocalStorage();
export function runAsApp(fn) {
  return actor.run('app', fn);
}

export class ApiError extends Error {
  constructor(what, status, body) {
    super(`${what} failed (${status}): ${String(body || '').slice(0, 400)}`);
    this.name = 'ApiError';
    this.status = status;
    this.body = body;
  }
}

function client(who) {
  if (actor.getStore() === 'app') return asApp();
  return who === 'user' ? asUser() : asApp();
}

async function call(product, who, path, { method = 'GET', body, headers = {}, what, allow = [] } = {}) {
  const isForm = typeof FormData !== 'undefined' && body instanceof FormData;
  const init = {
    method,
    headers: {
      Accept: 'application/json',
      ...(body !== undefined && !isForm ? { 'Content-Type': 'application/json' } : {}),
      ...headers,
    },
  };
  if (body !== undefined) init.body = isForm ? body : JSON.stringify(body);
  const c = client(who);
  const res = product === 'confluence' ? await c.requestConfluence(path, init) : await c.requestJira(path, init);
  if (res.status === 204) return null;
  const text = await res.text();
  if (!res.ok) {
    if (allow.includes(res.status)) return { __status: res.status, __body: text };
    throw new ApiError(what || `${method} ${product}`, res.status, text);
  }
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

/** Jira or JSM REST call. `path` must be built with the `route` tag. */
export function jira(who, path, opts) {
  return call('jira', who, path, opts);
}

export function confluence(who, path, opts) {
  return call('confluence', who, path, opts);
}

/** Raw response (binary downloads). */
export async function jiraRaw(who, path, init = {}) {
  return client(who).requestJira(path, init);
}

export function isMissing(r) {
  return r && typeof r === 'object' && r.__status !== undefined;
}
