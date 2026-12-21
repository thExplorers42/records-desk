// Per-project settings (Forge KVS). A project is "enabled" when Records Desk prepares its requests.

import { kvs } from '@forge/kvs';
import { getJurisdiction } from '../core/jurisdictions.js';

const TIMEZONE = {
  'us-il': 'America/Chicago',
  'us-fed': 'America/New_York',
  'us-tx': 'America/Chicago',
  'us-wa': 'America/Los_Angeles',
  'us-ca': 'America/Los_Angeles',
  'us-ny': 'America/New_York',
  'us-nm': 'America/Denver',
  'us-fl': 'America/New_York',
  uk: 'Europe/London',
  'in-rti': 'Asia/Kolkata',
};

export const DEFAULTS = {
  enabled: false,
  jurisdiction: 'us-il',
  track: null,
  office: 'Records office',
  timezone: null,
  closures: [],
  ai: true,
  targetDays: 10,
  readingRoom: null, // { spaceId, spaceKey, name, url }
};

export function defaultTimezone(jurisdiction) {
  return TIMEZONE[jurisdiction] || 'UTC';
}

export async function getSettings(projectId) {
  const s = (await kvs.get(`settings:${projectId}`)) || {};
  const merged = { ...DEFAULTS, ...s };
  merged.jurisdiction = getJurisdiction(merged.jurisdiction).id;
  merged.timezone = merged.timezone || defaultTimezone(merged.jurisdiction);
  return merged;
}

const EDITABLE = ['jurisdiction', 'track', 'office', 'timezone', 'closures', 'ai', 'targetDays', 'readingRoom'];

export async function saveSettings(projectId, patch, { projectKey } = {}) {
  const current = (await kvs.get(`settings:${projectId}`)) || {};
  const next = { ...current };
  for (const k of EDITABLE) if (patch[k] !== undefined) next[k] = patch[k];
  if (patch.jurisdiction && patch.jurisdiction !== current.jurisdiction && !patch.timezone) next.timezone = null;
  if (Array.isArray(next.closures)) {
    next.closures = next.closures
      .map((c) => (typeof c === 'string' ? { date: c, name: 'Office closed' } : c))
      .filter((c) => /^\d{4}-\d{2}-\d{2}$/.test(c?.date || ''))
      .sort((a, b) => a.date.localeCompare(b.date));
  }
  if (projectKey) next.projectKey = projectKey;
  await kvs.set(`settings:${projectId}`, next);
  return getSettings(projectId);
}

export async function setEnabled(projectId, projectKey, enabled) {
  const current = (await kvs.get(`settings:${projectId}`)) || {};
  await kvs.set(`settings:${projectId}`, { ...current, enabled, projectKey });
  const list = (await kvs.get('projects')) || [];
  const rest = list.filter((p) => p.id !== String(projectId));
  await kvs.set('projects', enabled ? [...rest, { id: String(projectId), key: projectKey }] : rest);
}

/** Enabled projects: [{ id, key }]. */
export async function enabledProjects() {
  return (await kvs.get('projects')) || [];
}

/** Closure dates in the shape the deadline engine takes (ISO strings). */
export function closureDates(settings) {
  return (settings.closures || []).map((c) => (typeof c === 'string' ? c : c.date)).filter(Boolean);
}

/** Settings as the pure core expects them. */
export function coreSettings(settings) {
  return { ...settings, closures: closureDates(settings) };
}

/** The office's local date for an instant. */
export function localDate(instant, timezone) {
  const d = instant ? new Date(instant) : new Date();
  try {
    return new Intl.DateTimeFormat('en-CA', { timeZone: timezone || 'UTC', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
  } catch {
    return d.toISOString().slice(0, 10);
  }
}
