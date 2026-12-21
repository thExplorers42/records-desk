// Published sources the matcher checks: the reading-room pages, cached in KVS so preparing a request does not
// re-read Confluence every time. The cache is refreshed when Records Desk publishes a page, when the clerk asks,
// and when it is older than an hour.

import { kvs } from '@forge/kvs';
import { listPages, pageToSource } from './confluence.js';

const MAX_AGE_MS = 60 * 60 * 1000;
const CHUNK = 90 * 1024;

function cacheKey(settings) {
  return settings.readingRoom?.spaceId ? `sources:space:${settings.readingRoom.spaceId}` : `sources:project:${settings.projectKey || 'none'}`;
}

async function writeChunked(key, list) {
  const json = JSON.stringify(list);
  const parts = [];
  for (let i = 0; i < json.length; i += CHUNK) parts.push(json.slice(i, i + CHUNK));
  for (let i = 0; i < parts.length; i += 1) await kvs.set(`${key}:${i}`, parts[i]);
  await kvs.set(key, { parts: parts.length, count: list.length, at: Date.now() });
}

async function readChunked(key) {
  const head = await kvs.get(key);
  if (!head) return null;
  let json = '';
  for (let i = 0; i < head.parts; i += 1) json += (await kvs.get(`${key}:${i}`)) || '';
  try {
    return { list: JSON.parse(json || '[]'), at: head.at, count: head.count };
  } catch {
    return null;
  }
}

/** Re-read the reading room and cache it. Returns the sources. */
export async function refreshSources(settings, who = 'app') {
  if (!settings.readingRoom?.spaceId) {
    const existing = await readChunked(cacheKey(settings));
    return existing?.list || [];
  }
  const pages = await listPages(settings.readingRoom.spaceId, { who });
  const list = pages
    .filter((p) => p.id !== settings.readingRoom.homepageId && !/^Reading room$/i.test(p.title))
    .map(pageToSource)
    .filter((s) => s.title && (s.description || s.columns.length));
  await writeChunked(cacheKey(settings), list);
  return list;
}

/** Sources for matching, refreshed when stale. Never throws: matching works without sources. */
export async function getSources(settings, { maxAgeMs = MAX_AGE_MS } = {}) {
  try {
    const cached = await readChunked(cacheKey(settings));
    if (cached && (Date.now() - cached.at < maxAgeMs || !settings.readingRoom?.spaceId)) return cached.list;
    return await refreshSources(settings);
  } catch (e) {
    console.warn('records-desk: sources unavailable', String(e.message || e).slice(0, 300));
    const cached = await readChunked(cacheKey(settings)).catch(() => null);
    return cached?.list || [];
  }
}

/** Without Confluence: keep published sources in KVS only (same shape as pages). */
export async function storeSources(settings, list) {
  await writeChunked(cacheKey(settings), list);
}

export async function sourcesInfo(settings) {
  const head = await kvs.get(cacheKey(settings));
  return head ? { count: head.count, at: head.at } : { count: 0, at: null };
}
