// The shared-search map: requests on the left, the one search they wait on, the replies it answers.
// Runs in UI Kit's <Frame> on the Today page. The page sends the data with Forge events; nothing is fetched here.
// Built into static/flow/flow.js by scripts/build-frame.mjs.
import { events, router, view } from '@forge/bridge';

const SVG = 'http://www.w3.org/2000/svg';
const root = document.getElementById('root');
let groups = [];

function el(tag, className, text) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (text !== undefined && text !== null) e.textContent = text;
  return e;
}

function issueLink(key) {
  const a = el('a', 'key', key);
  a.href = `/browse/${key}`;
  a.addEventListener('click', (e) => {
    e.preventDefault();
    if (e.metaKey || e.ctrlKey) router.open(`/browse/${key}`);
    else router.navigate(`/browse/${key}`);
  });
  return a;
}

function drawGroup(g) {
  const map = el('section', 'map');
  map.setAttribute('aria-label', `${g.waiting.length} requests share one search: ${g.summary}`);
  const lines = document.createElementNS(SVG, 'svg');
  lines.setAttribute('aria-hidden', 'true');
  lines.setAttribute('class', 'lines');
  map.append(lines);

  const left = el('div', 'col');
  const right = el('div', 'col replies');
  for (const r of g.requests) {
    const node = el('div', 'node request');
    const head = el('div', 'row');
    head.append(issueLink(r.key), el('span', `lozenge ${r.tone}`, r.daysLabel));
    node.append(head, el('div', 'summary', r.summary));
    left.append(node);
    const reply = el('div', 'node reply');
    reply.append(el('span', 'muted', 'Reply to'), document.createTextNode(' '), el('span', 'strong', r.key));
    right.append(reply);
  }
  const mid = el('div', 'col');
  const search = el('div', 'node search');
  const head = el('div', 'row');
  if (g.key) head.append(issueLink(g.key));
  else head.append(el('span', 'strong', 'One search'));
  head.append(el('span', `lozenge ${g.key ? 'inprogress' : 'default'}`, g.key ? g.status || 'Open' : 'Not started'));
  search.append(head, el('div', 'summary', g.summary));
  if (g.dueLabel) search.append(el('div', 'muted', `Due ${g.dueLabel}`));
  if (!g.key && g.requests[0]) {
    const go = el('button', 'button', `Open ${g.requests[0].key} to start`);
    go.type = 'button';
    go.addEventListener('click', () => router.navigate(`/browse/${g.requests[0].key}`));
    search.append(go);
  }
  mid.append(search);
  map.append(left, mid, right);
  root.append(map);
}

function connect(map) {
  const svg = map.querySelector('.lines');
  const box = map.getBoundingClientRect();
  svg.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`);
  svg.replaceChildren();
  const hub = map.querySelector('.search').getBoundingClientRect();
  const path = (x1, y1, x2, y2) => {
    const p = document.createElementNS(SVG, 'path');
    const bend = (x2 - x1) / 2;
    p.setAttribute('d', `M${x1} ${y1} C${x1 + bend} ${y1} ${x2 - bend} ${y2} ${x2} ${y2}`);
    svg.append(p);
    const dot = document.createElementNS(SVG, 'circle');
    dot.setAttribute('cx', x2);
    dot.setAttribute('cy', y2);
    dot.setAttribute('r', 3.5);
    svg.append(dot);
  };
  const hubY = hub.top - box.top + hub.height / 2;
  for (const n of map.querySelectorAll('.request')) {
    const r = n.getBoundingClientRect();
    path(r.right - box.left, r.top - box.top + r.height / 2, hub.left - box.left, hubY);
  }
  for (const n of map.querySelectorAll('.reply')) {
    const r = n.getBoundingClientRect();
    if (r.width) path(hub.right - box.left, hubY, r.left - box.left, r.top - box.top + r.height / 2);
  }
}

const connectAll = () => document.querySelectorAll('.map').forEach(connect);

function draw() {
  root.replaceChildren();
  groups.forEach(drawGroup);
  requestAnimationFrame(connectAll);
}

new ResizeObserver(connectAll).observe(root);

(async () => {
  try { await view.theme.enable(); } catch { /* the stylesheet has light fallbacks */ }
  await events.on('records-desk.flow.data', (data) => {
    groups = Array.isArray(data?.groups) ? data.groups : [];
    draw();
    return events.emit('records-desk.flow.drawn');
  });
  await events.emit('records-desk.flow.ready');
})();
