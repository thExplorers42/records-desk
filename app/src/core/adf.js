// Letter blocks → Atlassian Document Format, for Jira comments and Confluence-free previews.

function textNodes(text, marks) {
  const parts = String(text).split('\n');
  const out = [];
  parts.forEach((part, i) => {
    if (i > 0) out.push({ type: 'hardBreak' });
    if (part) out.push(marks ? { type: 'text', text: part, marks } : { type: 'text', text: part });
  });
  return out;
}

/** A line that names a source: its title becomes the link, in place. */
function linkedLine({ text, link }) {
  const href = link?.url;
  const at = href && link.title ? text.lastIndexOf(link.title) : -1;
  if (!href) return textNodes(text);
  if (at < 0) return [...textNodes(`${text} `), { type: 'text', text: href, marks: [{ type: 'link', attrs: { href } }] }];
  const out = [];
  if (at > 0) out.push({ type: 'text', text: text.slice(0, at) });
  out.push({ type: 'text', text: link.title, marks: [{ type: 'link', attrs: { href } }] });
  if (at + link.title.length < text.length) out.push({ type: 'text', text: text.slice(at + link.title.length) });
  return out;
}

function paragraph(content) {
  return { type: 'paragraph', content: content.length ? content : [] };
}

export function blocksToAdf(blocks) {
  const content = [];
  for (const b of blocks) {
    if (b.type === 'p') {
      content.push(paragraph(textNodes(b.text)));
    } else if (b.type === 'item') {
      content.push(paragraph([{ type: 'text', text: `${b.n}. ${b.title}`, marks: [{ type: 'strong' }] }]));
      const inner = [];
      for (const line of b.lines) inner.push({ type: 'listItem', content: [paragraph(typeof line === 'string' ? textNodes(line) : linkedLine(line))] });
      for (const link of b.links || []) {
        inner.push({ type: 'listItem', content: [paragraph([{ type: 'text', text: link.title, marks: [{ type: 'link', attrs: { href: link.url } }] }])] });
      }
      if (inner.length) content.push({ type: 'bulletList', content: inner });
    }
  }
  return { version: 1, type: 'doc', content };
}

/** Plain text from an ADF document (for matching on comment bodies). */
export function adfToText(node) {
  if (!node) return '';
  if (typeof node === 'string') return node;
  if (node.type === 'text') return node.text || '';
  if (node.type === 'hardBreak') return '\n';
  const inner = (node.content || []).map(adfToText).join(node.type === 'doc' || node.type === 'bulletList' || node.type === 'orderedList' ? '\n' : '');
  return node.type === 'paragraph' || node.type === 'listItem' || node.type === 'heading' ? `${inner}\n` : inner;
}

const URL_RE = /https?:\/\/[^\s<>()"]+[^\s<>()".,;:!?]/g;

function linkified(line) {
  const out = [];
  let last = 0;
  for (const m of line.matchAll(URL_RE)) {
    if (m.index > last) out.push({ type: 'text', text: line.slice(last, m.index) });
    out.push({ type: 'text', text: m[0], marks: [{ type: 'link', attrs: { href: m[0] } }] });
    last = m.index + m[0].length;
  }
  if (last < line.length) out.push({ type: 'text', text: line.slice(last) });
  return out;
}

/** Plain text a clerk edited → ADF: blank lines separate paragraphs, line breaks are kept, URLs become links. */
export function textToAdf(text) {
  const paras = String(text || '').replace(/\r\n/g, '\n').split(/\n\s*\n/);
  const content = [];
  for (const para of paras) {
    const lines = para.split('\n').map((l) => l.replace(/\s+$/, ''));
    if (!lines.some((l) => l.trim())) continue;
    const inner = [];
    lines.forEach((l, i) => {
      if (i > 0) inner.push({ type: 'hardBreak' });
      inner.push(...linkified(l.replace(/^ {1,3}(?=\S)/, '')));
    });
    content.push({ type: 'paragraph', content: inner });
  }
  return { version: 1, type: 'doc', content };
}
