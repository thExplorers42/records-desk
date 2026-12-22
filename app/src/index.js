// One Search: Forge entry points.

import { kvs } from '@forge/kvs';
import { buildResolver } from './resolvers.js';
import { prepareIssue, handleComment, enqueue } from './forge/pipeline.js';
import { enabledProjects } from './forge/settings.js';
import { refreshSources } from './forge/sources.js';
import { getSettings } from './forge/settings.js';
import { getDueWork, findPublished, findSimilar, explainDeadline, requestBrief, prepareAgain, planSharedSearch, startSearch } from './forge/actions.js';

export const resolver = buildResolver();

const CONTENT_FIELDS = new Set(['summary', 'description']);

/** Jira events → queue. Only enabled projects; only changes that matter. */
export async function onIssueEvent(event) {
  const issue = event?.issue;
  if (!issue?.key) return;
  const projects = await enabledProjects();
  const projectId = issue.fields?.project?.id ? String(issue.fields.project.id) : null;
  const projectKey = issue.fields?.project?.key || issue.key.split('-')[0];
  const project = projects.find((p) => p.id === projectId || p.key === projectKey);
  if (!project) return;
  if (await kvs.get(`loading:${project.id}`)) return; // the sample loader prepares its own requests in order
  if (event.eventType === 'avi:jira:commented:issue') {
    if (event.comment?.id) await enqueue({ type: 'comment', issueKey: issue.key, commentId: String(event.comment.id) }, { projectId: project.id });
    return;
  }
  if (event.eventType === 'avi:jira:updated:issue') {
    const changed = (event.changelog?.items || []).map((i) => String(i.field || i.fieldId || '').toLowerCase());
    if (!changed.some((f) => CONTENT_FIELDS.has(f))) return;
  }
  await enqueue({ type: 'prepare', issueKey: issue.key, force: false }, { projectId: project.id });
}

async function runPrepare(issueKey, opts) {
  try {
    return await prepareIssue(issueKey, opts);
  } finally {
    await kvs.delete(`preparing:${issueKey}`).catch(() => {});
  }
}

/** Queue consumer: preparation and other background work. */
export async function prepareWorker(event) {
  const body = event?.body || {};
  const started = Date.now();
  try {
    if (body.type === 'prepare') {
      const r = await runPrepare(body.issueKey, { force: Boolean(body.force), refresh: Boolean(body.refresh) });
      if (r?.skipped) console.log('records-desk: skipped', body.issueKey, r.skipped);
    } else if (body.type === 'prepareMany') {
      const keys = body.keys || [];
      for (let i = 0; i < keys.length; i += 1) {
        if (Date.now() - started > 230000) {
          const rest = keys.slice(i);
          const projectId = body.projectId;
          await enqueue({ type: 'prepareMany', keys: rest, force: body.force, projectId }, { projectId });
          console.log('records-desk: continuing in a new job', rest.length);
          return;
        }
        try {
          await runPrepare(keys[i], { force: body.force !== false });
        } catch (e) {
          console.error('records-desk: prepare failed', keys[i], String(e?.stack || e).slice(0, 800));
        }
      }
    } else if (body.type === 'comment') {
      const r = await handleComment(body.issueKey, body.commentId);
      console.log('records-desk: comment', body.issueKey, JSON.stringify(r));
    } else if (body.type === 'refreshSources') {
      const settings = await getSettings(body.projectId);
      await refreshSources({ ...settings, projectKey: body.projectKey });
    }
  } catch (e) {
    console.error('records-desk: job failed', JSON.stringify({ type: body.type, key: body.issueKey }), String(e?.stack || e).slice(0, 1500));
    if (e?.status === 429 || e?.status >= 500) throw e; // let the queue retry transient failures
  }
}

// ---- Rovo actions and MCP tools ----

// Which caller sent the call (Rovo chat or an MCP client): the names of the context fields only, never their values.
const keysOf = (o) => (o && typeof o === 'object' ? Object.keys(o).sort().join(',') : '');

function action(name, fn) {
  return async (payload, context) => {
    const started = Date.now();
    const caller = { payload: keysOf(payload), context: keysOf(payload?.context), invocation: keysOf(context) };
    try {
      const out = await fn(payload || {}, context);
      console.log('records-desk: action', JSON.stringify({ name, ms: Date.now() - started, ok: out?.ok !== false, caller }));
      return out;
    } catch (e) {
      console.error('records-desk: action failed', name, JSON.stringify(caller), String(e?.stack || e).slice(0, 1000));
      // Over MCP, a tool that reads Jira as the person fails until the person has used One Search in Rovo once
      // (an Atlassian platform issue for apps with Jira and Confluence scopes). Say what to do, not "try again".
      if (/NEEDS_AUTHENTICATION_ERR|Authentication Required/i.test(String(e?.message || e))) {
        return { ok: false, message: 'One Search cannot read Jira as you yet. Ask the One Search agent one question in Rovo chat, then try again.' };
      }
      return { ok: false, message: 'One Search could not answer that just now. Try again in a moment.' };
    }
  };
}

export const actionDueWork = action('get-due-work', getDueWork);
export const actionFindPublished = action('find-published', findPublished);
export const actionFindSimilar = action('find-similar-requests', findSimilar);
export const actionExplainDeadline = action('explain-deadline', explainDeadline);
export const actionRequestBrief = action('get-request-brief', requestBrief);
export const actionPrepare = action('prepare-request', prepareAgain);
export const actionPlanSearch = action('plan-search', planSharedSearch);
export const actionStartSearch = action('start-search', startSearch);
