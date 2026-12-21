// Confluence: the reading room is a space. Each page describes one published record set: a dataset on the
// office's open-data portal, or records released through Records Desk. JSM's knowledge base can use the same
// space, so the portal suggests these pages before a requester files.

import { route } from '@forge/api';
import { confluence, ApiError } from './api.js';

export async function confluenceAvailable() {
  try {
    await confluence('app', route`/wiki/api/v2/spaces?limit=1`, { what: 'Check Confluence' });
    return true;
  } catch (e) {
    console.warn('records-desk: Confluence not available', String(e.message || e).slice(0, 200));
    return false;
  }
}

export async function getSpaceByKey(key) {
  const r = await confluence('app', route`/wiki/api/v2/spaces?keys=${key}`, { what: 'Find space' });
  const s = r?.results?.[0];
  if (!s) return null;
  return { id: s.id, key: s.key, name: s.name, homepageId: s.homepageId, url: r?._links?.base ? `${r._links.base}${s._links?.webui || ''}` : null };
}

export async function listSpaces({ limit = 100 } = {}) {
  const r = await confluence('app', route`/wiki/api/v2/spaces?limit=${limit}&type=global&status=current`, { what: 'List spaces' });
  return (r?.results || []).map((s) => ({ id: s.id, key: s.key, name: s.name }));
}

export async function createSpace(key, name, who = 'user') {
  try {
    await confluence(who, route`/wiki/rest/api/space`, {
      method: 'POST',
      body: { key, name, description: { plain: { value: 'Records the office has published. Records Desk checks new requests against these pages.', representation: 'plain' } } },
      what: 'Create reading-room space',
    });
  } catch (e) {
    if (!(e instanceof ApiError) || e.status !== 400 || !/exist/i.test(e.body || '')) throw e;
  }
  return getSpaceByKey(key);
}

/** All current pages of a space with their storage bodies. */
export async function listPages(spaceId, { max = 500, who = 'app' } = {}) {
  const out = [];
  let cursor = null;
  let base = null;
  do {
    const r = cursor
      ? await confluence(who, route`/wiki/api/v2/spaces/${spaceId}/pages?body-format=storage&limit=100&status=current&cursor=${cursor}`, { what: 'Read reading room' })
      : await confluence(who, route`/wiki/api/v2/spaces/${spaceId}/pages?body-format=storage&limit=100&status=current`, { what: 'Read reading room' });
    base = r?._links?.base || base;
    for (const p of r?.results || []) out.push({ ...p, webUrl: base && p._links?.webui ? `${base}${p._links.webui}` : null });
    const next = r?._links?.next;
    cursor = next ? new URL(next, 'https://x').searchParams.get('cursor') : null;
  } while (cursor && out.length < max);
  return out;
}

export async function findPageByTitle(spaceId, title) {
  const r = await confluence('app', route`/wiki/api/v2/pages?space-id=${spaceId}&title=${title}&status=current`, { what: 'Find page' });
  const p = r?.results?.[0];
  return p ? { ...p, webUrl: r?._links?.base && p._links?.webui ? `${r._links.base}${p._links.webui}` : null } : null;
}

export async function createPage({ spaceId, title, storage, parentId, who = 'app' }) {
  const body = { spaceId: String(spaceId), status: 'current', title, body: { representation: 'storage', value: storage } };
  if (parentId) body.parentId = String(parentId);
  const p = await confluence(who, route`/wiki/api/v2/pages`, { method: 'POST', body, what: `Create page "${title}"` });
  return { ...p, webUrl: p?._links?.base && p._links?.webui ? `${p._links.base}${p._links.webui}` : null };
}

/** Replace a page's body (one new version). `version` is the page's current version number. */
export async function updatePage({ id, title, storage, version, who = 'app' }) {
  const body = { id: String(id), status: 'current', title, body: { representation: 'storage', value: storage }, version: { number: (Number(version) || 1) + 1 } };
  return confluence(who, route`/wiki/api/v2/pages/${id}`, { method: 'PUT', body, what: `Update page "${title}"` });
}

export async function attachToPage(pageId, files, who = 'app') {
  if (!files.length) return [];
  const form = new FormData();
  for (const f of files) form.append('file', new Blob([f.data], { type: f.mimeType || 'application/octet-stream' }), f.filename);
  form.append('minorEdit', 'true');
  const r = await confluence(who, route`/wiki/rest/api/content/${pageId}/child/attachment`, {
    method: 'PUT',
    body: form,
    headers: { 'X-Atlassian-Token': 'nocheck' },
    what: 'Attach files to page',
  });
  return r?.results || [];
}

// ---- Page format ---------------------------------------------------------------------------------------------

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Storage-format body for a published dataset. Plain, readable, and parseable back into a source. */
export function datasetPageBody(src) {
  const cols = (src.columns || []).map((c) => (typeof c === 'string' ? c : c.name)).filter(Boolean);
  const parts = [];
  parts.push(`<p>${esc(src.description || '')}</p>`);
  const covers = src.coverage?.label || src.coverage?.text;
  if (covers) parts.push(`<p><strong>Covers:</strong> ${esc(covers)}</p>`);
  if (cols.length) parts.push(`<p><strong>Fields:</strong> ${esc(cols.join(', '))}</p>`);
  if (src.url) parts.push(`<p><strong>Where:</strong> <a href="${esc(src.url)}">${esc(src.url)}</a></p>`);
  const pub = [src.publisher, src.licence ? `Licence: ${src.licence}` : null, src.rowsUpdatedAt ? `Last updated ${String(src.rowsUpdatedAt).slice(0, 10)}` : null].filter(Boolean).join('. ');
  if (pub) parts.push(`<p><strong>Published by:</strong> ${esc(pub)}</p>`);
  parts.push('<p><strong>About this page:</strong> A dataset the publisher makes available on its open-data portal, listed here so requesters and Records Desk can find it. It is not a record released in response to a request.</p>');
  if (/chicago/i.test(src.publisher || '')) parts.push(`<p><strong>Disclaimer:</strong> ${esc(CHICAGO_DISCLAIMER)}</p>`);
  return parts.join('\n');
}

const CHICAGO_DISCLAIMER = "This site provides applications using data that has been modified for use from its original source, www.cityofchicago.org, the official website of the City of Chicago. The City of Chicago makes no claims as to the content, accuracy, timeliness, or completeness of any of the data provided at this site. The data provided at this site is subject to change at any time. It is understood that the data provided at this site is being used at one's own risk.";

/** Storage-format body for records released through Records Desk. */
export function releasePageBody({ summary, text, requests = [], files = [], released, covers = null, linkFiles = true }) {
  const parts = [];
  parts.push(`<p>${esc(summary)}</p>`);
  if (text) parts.push(`<p>${esc(text)}</p>`);
  if (covers) parts.push(`<p><strong>Covers:</strong> ${esc(covers)}</p>`);
  // Each file links to the copy attached to this page, so the next person can open the records from here.
  const file = (f) => (linkFiles ? `<ac:link><ri:attachment ri:filename="${esc(f)}" /></ac:link>` : esc(f));
  if (files.length) parts.push(`<p><strong>Files:</strong> ${files.map(file).join(', ')}</p>`);
  parts.push(`<p><strong>Released:</strong> ${esc(released)}${requests.length ? ` in response to ${requests.length} request${requests.length === 1 ? '' : 's'}` : ''}.</p>`);
  return parts.join('\n');
}

const ENTITIES = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", rsquo: "'", lsquo: "'", rdquo: '"', ldquo: '"', ndash: '–', mdash: '—', hellip: '…', bull: '•', middot: '·' };

export const decodeEntities = (s) => String(s || '')
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
  .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m);

export const stripTags = (html) => decodeEntities(String(html || '')
  .replace(/<br\s*\/?>/gi, '\n')
  .replace(/<\/(p|li|h\d|tr|div)>/gi, '\n')
  .replace(/<[^>]+>/g, ' '))
  .replace(/[ \t]+/g, ' ')
  .replace(/\n\s+/g, '\n')
  .trim();

/** A reading-room page as a matchable source. Works for pages people write by hand too. */
export function pageToSource(page) {
  const html = page.body?.storage?.value || '';
  const text = stripTags(html);
  const fieldLine = text.match(/(?:^|\n)\s*(?:Fields|Columns):\s*(.+)/i);
  const whereRaw = html.match(/<strong>\s*Where:\s*<\/strong>\s*<a [^>]*href="([^"]+)"/i);
  const firstRaw = html.match(/<a [^>]*href="(https?:[^"]+)"/i);
  const where = whereRaw ? [whereRaw[0], decodeEntities(whereRaw[1])] : null;
  const firstLink = firstRaw ? [firstRaw[0], decodeEntities(firstRaw[1])] : null;
  const description = text
    .split('\n')
    .filter((l) => !/^\s*(Fields|Columns|Where|Published by|Released|Files|About this page|Disclaimer|Covers):/i.test(l))
    .join(' ')
    .trim();
  const covers = text.match(/(?:^|\n)\s*Covers:\s*(.+)/i);
  return {
    id: `page-${page.id}`,
    pageId: page.id,
    title: decodeEntities(page.title),
    description: covers ? `${description} Covers: ${covers[1]}` : description,
    columns: fieldLine ? fieldLine[1].split(/\s*,\s*/).filter(Boolean) : [],
    url: (where?.[1] || firstLink?.[1] || page.webUrl || null),
    pageUrl: page.webUrl || null,
    kind: where ? 'dataset' : 'page',
  };
}
