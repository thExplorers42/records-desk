// Draws a UI Kit component tree (the document a screen sends to the Atlassian host, saved by scripts/render-ui.mjs)
// with the Atlaskit components UI Kit is built on, so a screen can be looked at without the host.
// An approximation: the real host adds its own frame, fonts and some spacing.
import React from 'react';
import { createRoot } from 'react-dom/client';
import { Box, Stack, Inline, Text, Pressable, xcss } from '@atlaskit/primitives';
import Heading from '@atlaskit/heading';
import Button, { ButtonGroup } from '@atlaskit/button';
import Badge from '@atlaskit/badge';
import { ProgressTracker } from '@atlaskit/progress-tracker';
import ProgressBar from '@atlaskit/progress-bar';
import LoadingButton from '@atlaskit/button/loading-button';
import { Checkbox } from '@atlaskit/checkbox';
import { Code } from '@atlaskit/code';
import { DatePicker } from '@atlaskit/datetime-picker';
import DynamicTable from '@atlaskit/dynamic-table';
import EmptyState from '@atlaskit/empty-state';
import { Label, HelperMessage } from '@atlaskit/form';
import Link from '@atlaskit/link';
import Lozenge from '@atlaskit/lozenge';
import Modal, { ModalBody, ModalFooter, ModalHeader, ModalTitle, ModalTransition } from '@atlaskit/modal-dialog';
import SectionMessage from '@atlaskit/section-message';
import Select from '@atlaskit/select';
import Spinner from '@atlaskit/spinner';
import Tabs, { Tab, TabList, TabPanel } from '@atlaskit/tabs';
import TextArea from '@atlaskit/textarea';
import Textfield from '@atlaskit/textfield';
import Toggle from '@atlaskit/toggle';
import light from '@atlaskit/tokens/dist/esm/artifacts/themes/atlassian-light.js';
import spacing from '@atlaskit/tokens/dist/esm/artifacts/themes/atlassian-spacing.js';
import typography from '@atlaskit/tokens/dist/esm/artifacts/themes/atlassian-typography.js';
import shape from '@atlaskit/tokens/dist/esm/artifacts/themes/atlassian-shape.js';

const style = document.createElement('style');
style.textContent = [light, spacing, typography, shape].join('\n') + `
  body { margin: 0; font: var(--ds-font-body); font-family: var(--ds-font-family-body); color: var(--ds-text); background: var(--ds-surface); }
  ul.rd-list, ol.rd-list { margin: 0; padding-inline-start: 24px; }
  ul.rd-list li + li, ol.rd-list li + li { margin-top: 4px; }
`;
document.head.appendChild(style);

const noop = () => {};
const pick = (p, keys) => Object.fromEntries(keys.filter((k) => p[k] !== undefined).map((k) => [k, p[k]]));
const parse = (v) => (typeof v === 'string' ? JSON.parse(v) : v);
const styles = (p) => (p.xcss ? xcss(parse(p.xcss)) : undefined);

function textOf(node) {
  if (!node) return '';
  if (node.type === 'String') return node.props.text;
  return (node.children || []).map(textOf).join('');
}

function table(node, key) {
  const part = (name) => (node.children || []).find((c) => c.type === 'ContentWrapper' && c.props?.name === name);
  const cell = (c, i) => ({ key: c.props?.cellKey ?? i, content: (c.children || []).map((x, j) => draw(x, j)), isSortable: c.props?.isSortable, width: c.props?.width });
  const head = part('head');
  const rows = part('rows');
  return (
    <DynamicTable
      key={key}
      head={head ? { cells: (head.children || []).map(cell) } : undefined}
      rows={(rows?.children || []).map((r, i) => ({ key: r.props?.rowKey ?? String(i), cells: (r.children || []).map(cell) }))}
      rowsPerPage={node.props?.rowsPerPage}
      defaultPage={1}
      emptyView={node.props?.emptyView ? <Text>{String(node.props.emptyView)}</Text> : undefined}
    />
  );
}

function draw(node, key) {
  if (!node) return null;
  if (node.type === 'String') return node.props.text;
  const p = node.props || {};
  const kids = (node.children || []).map((c, i) => draw(c, i));
  switch (node.type) {
    case 'Root': return <React.Fragment key={key}>{kids}</React.Fragment>;
    case 'Box': return <Box key={key} xcss={styles(p)} {...pick(p, ['padding', 'backgroundColor', 'as'])}>{kids}</Box>;
    case 'Pressable': return <Pressable key={key} xcss={styles(p)} onClick={noop}>{kids}</Pressable>;
    case 'Stack': return <Stack key={key} {...pick(p, ['space', 'alignInline', 'alignBlock', 'grow', 'spread'])}>{kids}</Stack>;
    case 'Inline': return <Inline key={key} {...pick(p, ['space', 'alignBlock', 'alignInline', 'spread', 'shouldWrap', 'rowSpace', 'separator', 'grow'])}>{kids}</Inline>;
    case 'Text': return <Text key={key} {...pick(p, ['size', 'color', 'weight', 'align', 'maxLines', 'as'])}>{kids}</Text>;
    case 'Heading': return <Heading key={key} size={p.size || 'medium'} as={p.as}>{kids}</Heading>;
    case 'Button': return <Button key={key} {...pick(p, ['appearance', 'spacing', 'isDisabled', 'isSelected', 'shouldFitContainer'])} onClick={noop}>{kids}</Button>;
    case 'LoadingButton': return <LoadingButton key={key} {...pick(p, ['appearance', 'spacing', 'isDisabled', 'isLoading', 'isSelected', 'shouldFitContainer'])} onClick={noop}>{kids}</LoadingButton>;
    case 'Lozenge': return <Lozenge key={key} {...pick(p, ['appearance', 'isBold', 'maxWidth'])}>{kids}</Lozenge>;
    case 'SectionMessage': return <SectionMessage key={key} {...pick(p, ['appearance', 'title'])}>{kids}</SectionMessage>;
    case 'ButtonGroup': return <ButtonGroup key={key}>{kids}</ButtonGroup>;
    case 'Badge': return <Badge key={key}>{textOf(node)}</Badge>;
    case 'ProgressTracker': return <ProgressTracker key={key} spacing={p.spacing} items={parse(p.items)} />;
    case 'ProgressBar': return <ProgressBar key={key} value={p.value} />;
    case 'Icon': return <span key={key} style={{ width: 16, height: 16, flex: 'none', display: 'inline-block', border: '1px solid var(--ds-border)', borderRadius: 8 }} title={p.glyph} />;
    case 'Popup': return <React.Fragment key={key}>{(node.children || []).filter((c) => !(c.type === 'ContentWrapper' && c.props?.name !== 'trigger')).map((c, i) => draw(c, i))}</React.Fragment>;
    case 'ContentWrapper': return <React.Fragment key={key}>{kids}</React.Fragment>;
    // Atlassian's chart package is not public: a stand-in that keeps the size.
    case 'StackBarChart': case 'DonutChart': return <pre key={key} style={{ height: p.height, overflow: 'hidden', fontSize: 9 }}>{`${node.type} ${JSON.stringify(parse(p.data)).slice(0, 700)}`}</pre>;
    case 'Frame': return <div key={key} style={{ border: '1px dashed' }}>[Frame flow]</div>;
    case 'TagGroup': case 'Tag': return <span key={key}>{p.text}{kids}</span>;
    case 'Spinner': return <Spinner key={key} size={p.size} label={p.label} />;
    case 'Code': return <Code key={key}>{textOf(node)}</Code>;
    case 'Textfield': return <Textfield key={key} {...pick(p, ['isCompact', 'placeholder', 'width', 'isDisabled', 'isInvalid', 'id'])} value={p.value ?? ''} onChange={noop} />;
    case 'TextArea': return <TextArea key={key} {...pick(p, ['placeholder', 'isDisabled', 'resize', 'minimumRows', 'maxHeight', 'id'])} value={p.value ?? ''} onChange={noop} />;
    case 'Select': return <Select key={key} inputId={p.inputId} options={parse(p.options) || []} value={parse(p.value) || null} placeholder={p.placeholder} isDisabled={p.isDisabled} onChange={noop} />;
    case 'DatePicker': return <DatePicker key={key} id={p.id} value={p.value || ''} placeholder={p.placeholder} onChange={noop} />;
    case 'Checkbox': return <Checkbox key={key} label={p.label} isChecked={Boolean(p.isChecked)} isDisabled={p.isDisabled} onChange={noop} />;
    case 'Toggle': return <Toggle key={key} id={p.id} isChecked={Boolean(p.isChecked)} isDisabled={p.isDisabled} onChange={noop} />;
    case 'Label': return <Label key={key} htmlFor={p.labelFor}>{kids}</Label>;
    case 'HelperMessage': return <HelperMessage key={key}>{kids}</HelperMessage>;
    case 'Link': return <Link key={key} href={p.href || '#'} target={p.openNewTab ? '_blank' : undefined}>{kids}</Link>;
    case 'List': return p.type === 'ordered' ? <ol key={key} className="rd-list">{kids}</ol> : <ul key={key} className="rd-list">{kids}</ul>;
    case 'ListItem': return <li key={key}>{kids}</li>;
    case 'DynamicTable': return table(node, key);
    case 'EmptyState': return <EmptyState key={key} header={p.header} description={p.description} />;
    case 'Tabs': return <Tabs key={key} id={p.id || 'tabs'}>{kids}</Tabs>;
    case 'TabList': return <TabList key={key}>{kids}</TabList>;
    case 'Tab': return <Tab key={key}>{kids}</Tab>;
    case 'TabPanel': return <TabPanel key={key}>{kids}</TabPanel>;
    case 'ModalTransition': return <ModalTransition key={key}>{kids}</ModalTransition>;
    case 'Modal': return <Modal key={key} width={p.width} onClose={noop}>{kids}</Modal>;
    case 'ModalHeader': return <ModalHeader key={key}>{kids}</ModalHeader>;
    case 'ModalTitle': return <ModalTitle key={key}>{kids}</ModalTitle>;
    case 'ModalBody': return <ModalBody key={key}>{kids}</ModalBody>;
    case 'ModalFooter': return <ModalFooter key={key}>{kids}</ModalFooter>;
    default:
      return <span key={key} style={{ outline: '2px dashed red' }} title={`unmapped ${node.type}`}>{`[${node.type}] ${textOf(node)}`}</span>;
  }
}

createRoot(document.getElementById('root')).render(<>{draw(window.__DOC__, 'root')}</>);
