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
      for (const line of b.lines) inner.push({ type: 'listItem', content: [paragraph(textNodes(line))] });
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
