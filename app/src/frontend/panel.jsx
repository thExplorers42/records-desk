import React, { useEffect, useRef, useState } from 'react';
import ForgeReconciler, {
  Box, Stack, Inline, Text, Heading, Icon, Lozenge, Button, Link, Modal, ModalBody, ModalFooter, ModalHeader, ModalTitle,
  ModalTransition, Popup, ProgressTracker, SectionMessage, Spinner, TextArea, Textfield, Select, DatePicker, Label,
  Checkbox, Pressable, List, ListItem, xcss,
} from '@forge/react';
import { invoke, view } from '@forge/bridge';
import { ClockStrip, MixBar, OUTCOME, Tour, flag, useTour } from './kit.jsx';

// Pressable is filled grey by default in Jira; a list row is clear until hovered.
const rowStyle = xcss({
  width: '100%',
  padding: 'space.100',
  borderRadius: 'radius.medium',
  backgroundColor: 'color.background.neutral.subtle',
  ':hover': { backgroundColor: 'color.background.neutral.subtle.hovered' },
});
const linkStyle = xcss({ padding: 'space.0', backgroundColor: 'color.background.neutral.subtle' });
const menuStyle = xcss({ padding: 'space.075', width: '200px' });
const menuRow = xcss({ width: '100%', paddingBlock: 'space.100', paddingInline: 'space.150', borderRadius: 'radius.small', textAlign: 'left', backgroundColor: 'color.background.neutral.subtle', ':hover': { backgroundColor: 'color.background.neutral.subtle.hovered' } });
const quoteStyle = xcss({
  paddingInlineStart: 'space.150',
  borderInlineStartWidth: 'border.width.outline',
  borderInlineStartStyle: 'solid',
  borderInlineStartColor: 'color.border',
});
const cardStyle = xcss({
  padding: 'space.150',
  borderRadius: 'radius.large',
  borderWidth: 'border.width',
  borderStyle: 'solid',
  borderColor: 'color.border',
});
const actionStyle = xcss({ padding: 'space.150', borderRadius: 'radius.large', backgroundColor: 'elevation.surface.sunken' });

const OUTCOME_OPTIONS = [
  { label: 'Published: answer with a link', value: 'published' },
  { label: 'Shared: same records as another request', value: 'shared' },
  { label: 'Search: gather the records', value: 'search' },
  { label: 'Clarify: ask the requester', value: 'clarify' },
  { label: 'Done: already answered', value: 'done' },
];

const toneOf = (item) => (OUTCOME[item.partlyPublished ? 'partly' : item.outcome] || OUTCOME.done).tone;
const issueLink = (key) => <Link href={`/browse/${key}`}>{key}</Link>;

function ago(iso) {
  if (!iso) return '';
  const s = Math.max(0, (Date.now() - Date.parse(iso)) / 1000);
  const n = (count, unit) => `${count} ${unit}${count === 1 ? '' : 's'} ago`;
  if (s < 90) return 'just now';
  if (s < 3600) return n(Math.round(s / 60), 'minute');
  if (s < 86400) return n(Math.round(s / 3600), 'hour');
  return n(Math.round(s / 86400), 'day');
}

// ---- Item detail ---------------------------------------------------------------------------------------------

function Reasons({ reasons }) {
  if (!reasons?.length) return null;
  return (
    <List type="unordered">
      {reasons.map((r, i) => <ListItem key={i}><Text size="small" color="color.text.subtle">{r}</Text></ListItem>)}
    </List>
  );
}

function SourceBlock({ label, source }) {
  if (!source) return null;
  return (
    <Stack space="space.050">
      <Inline space="space.075" alignBlock="center"><Text size="small" weight="semibold">{label}</Text>{source.checked ? <Lozenge>AI-checked</Lozenge> : null}</Inline>
      {source.url ? <Link href={source.url} openNewTab>{source.title}</Link> : <Text>{source.title}</Text>}
      <Reasons reasons={source.reasons} />
    </Stack>
  );
}

function ItemModal({ item, busy, onClose, onSave, onCreateTask }) {
  const [outcome, setOutcome] = useState(item.outcome);
  const [text, setText] = useState(item.text);
  const [question, setQuestion] = useState(item.question || '');
  const changed = outcome !== item.outcome || text.trim() !== item.text || (outcome === 'clarify' && question.trim() !== (item.question || ''));
  return (
    <Modal onClose={onClose} width="large">
      <ModalHeader>
        <Inline space="space.100" alignBlock="center"><ModalTitle>{`${item.n}. ${item.title}`}</ModalTitle><Lozenge appearance={toneOf(item)}>{item.outcomeLabel}</Lozenge></Inline>
      </ModalHeader>
      <ModalBody>
        <Stack space="space.200">
          <Stack space="space.050">
            <Text size="small" weight="semibold">In the requester's words</Text>
            <Box xcss={quoteStyle}><Text color="color.text.subtle">{item.quote}</Text></Box>
          </Stack>
          {item.source || item.partial || item.helpful || item.shared || item.sharedBy?.length || item.related?.length ? (
            <Box xcss={cardStyle}>
              <Stack space="space.200">
                <SourceBlock label="Published" source={item.source} />
                <SourceBlock label="Partly published" source={item.partial} />
                <SourceBlock label="Related published records" source={item.helpful} />
                {item.shared ? (
                  <Stack space="space.050">
                    <Text size="small" weight="semibold">Same records as</Text>
                    <Inline space="space.050">{issueLink(item.shared.issueKey)}<Text>{`item ${item.shared.n}`}</Text></Inline>
                    <Reasons reasons={item.shared.reasons} />
                  </Stack>
                ) : null}
                {item.sharedBy?.length ? (
                  <Stack space="space.050">
                    <Text size="small" weight="semibold">Also asked in</Text>
                    <Inline space="space.100" shouldWrap>{item.sharedBy.map((s) => <Inline key={s.issueKey} space="space.050">{issueLink(s.issueKey)}<Text>{`item ${s.n}`}</Text></Inline>)}</Inline>
                  </Stack>
                ) : null}
                {item.related?.length ? (
                  <Stack space="space.050">
                    <Text size="small" weight="semibold">Related, not the same</Text>
                    {item.related.map((r, i) => (
                      <Stack key={i} space="space.025">
                        {r.kind === 'request' ? <Inline space="space.050">{issueLink(r.issueKey)}<Text>{`item ${r.n}`}</Text></Inline> : (r.url ? <Link href={r.url} openNewTab>{r.title}</Link> : <Text>{r.title}</Text>)}
                        <Reasons reasons={r.reasons} />
                      </Stack>
                    ))}
                  </Stack>
                ) : null}
              </Stack>
            </Box>
          ) : null}
          <Stack space="space.050">
            <Label labelFor="rd-text">Records asked for</Label>
            <TextArea id="rd-text" value={text} minimumRows={2} onChange={(e) => setText(e.target.value)} />
            {item.clarified ? <Text size="small" color="color.text.subtle">{`Updated from the requester's answer${item.clarified.label ? ` on ${item.clarified.label}` : ''}. Before: "${item.clarified.from}"`}</Text> : null}
          </Stack>
          <Stack space="space.050">
            <Label labelFor="rd-outcome">Outcome</Label>
            <Select inputId="rd-outcome" options={OUTCOME_OPTIONS} value={OUTCOME_OPTIONS.find((o) => o.value === outcome)} onChange={(o) => setOutcome(o.value)} />
            <Text size="small" color="color.text.subtle">{item.edited ? 'Set by a person.' : item.why}</Text>
          </Stack>
          {outcome === 'clarify' ? (
            <Stack space="space.050">
              <Label labelFor="rd-question">Question for the requester</Label>
              <TextArea id="rd-question" value={question} minimumRows={2} onChange={(e) => setQuestion(e.target.value)} />
            </Stack>
          ) : null}
          {(item.outcome === 'search' || item.outcome === 'shared') ? (
            <Stack space="space.050">
              <Text size="small" weight="semibold">Search task</Text>
              {item.searchTask ? <Inline space="space.050">{issueLink(item.searchTask)}<Text size="small" color="color.text.subtle">gathers these records for every request that needs them.</Text></Inline> : (
                <Inline space="space.100" alignBlock="center">
                  <Button iconBefore="search" onClick={onCreateTask} isDisabled={busy}>Create search task</Button>
                  <Text size="small" color="color.text.subtle">Shared by every open request for these records.</Text>
                </Inline>
              )}
            </Stack>
          ) : null}
        </Stack>
      </ModalBody>
      <ModalFooter>
        <Button appearance="subtle" onClick={onClose}>Close</Button>
        <Button appearance="primary" isDisabled={!changed || busy} onClick={() => onSave({ outcome, text, question })}>Save</Button>
      </ModalFooter>
    </Modal>
  );
}

// ---- Reply -----------------------------------------------------------------------------------------------------

function ReplyModal({ data, busy, onClose, onSend, onSave }) {
  const [text, setText] = useState(data.reply.text);
  const clar = data.reply.hasClarification;
  const effect = data.law.clarification;
  return (
    <Modal onClose={onClose} width="x-large">
      <ModalHeader><ModalTitle>Review reply</ModalTitle></ModalHeader>
      <ModalBody>
        <Stack space="space.200">
          <Text color="color.text.subtle">Sent as a public reply in your name, by email and in the portal.</Text>
          <TextArea value={text} minimumRows={16} onChange={(e) => setText(e.target.value)} />
          <Stack space="space.050">
            {clar ? (
              <Text size="small">
                {effect === 'none'
                  ? `It asks the requester to clarify. Under ${data.law.name} the due date does not change while you wait.`
                  : effect === 'pause'
                    ? `It asks the requester to clarify. Under ${data.law.name} the clock pauses until they answer.`
                    : `It asks the requester to clarify. Under ${data.law.name} the time to respond starts again when they answer.`}
              </Text>
            ) : null}
            {(data.counts.published || 0) > 0 ? <Text size="small">{data.counts.published === 1 ? 'The item answered with a link is marked done when you send this.' : `The ${data.counts.published} items answered with a link are marked done when you send this.`}</Text> : null}
          </Stack>
        </Stack>
      </ModalBody>
      <ModalFooter>
        <Button appearance="subtle" onClick={onClose}>Cancel</Button>
        <Button onClick={() => onSave(text)} isDisabled={busy}>Save draft</Button>
        <Button appearance="primary" onClick={() => onSend(text)} isDisabled={busy || !text.trim()}>Send reply</Button>
      </ModalFooter>
    </Modal>
  );
}

// ---- Deadline details ------------------------------------------------------------------------------------------

function DeadlineModal({ data, busy, onClose, onReceived, onTrack }) {
  const [date, setDate] = useState(data.received.date);
  const [changing, setChanging] = useState(false);
  const trackOptions = [{ label: 'Standard request', value: '' }, ...data.law.tracks.map((t) => ({ label: t.label, value: t.id }))];
  return (
    <Modal onClose={onClose} width="medium">
      <ModalHeader>
        <Inline space="space.100" alignBlock="center"><ModalTitle>{data.due.label}</ModalTitle>{data.due.note ? <Lozenge appearance={data.due.tone}>{data.due.note}</Lozenge> : null}</Inline>
      </ModalHeader>
      <ModalBody>
        <Stack space="space.300">
          <ClockStrip clock={data.clock} tone={data.due.tone} />
          <Stack space="space.150">
            {data.steps.map((s, i) => (
              <Inline key={i} space="space.150" alignBlock="start">
                <Icon glyph={i === 0 ? 'email' : i === data.steps.length - 1 ? 'flag' : 'calendar'} label="" color="color.icon.subtle" />
                <Stack space="space.0">
                  <Text>{s.text}</Text>
                  {s.citation ? <Text size="small" color="color.text.subtlest">{s.citation}</Text> : null}
                </Stack>
              </Inline>
            ))}
          </Stack>
          {data.due.acknowledgment ? <Text size="small">{data.due.acknowledgment}</Text> : null}
          {data.due.closeBy ? <Text size="small">{data.due.closeBy}</Text> : null}
          {changing ? (
            <Stack space="space.050">
              <Label labelFor="rd-received">Received</Label>
              <Inline space="space.100" alignBlock="center">
                <DatePicker id="rd-received" value={date} placeholder="Choose a date" onChange={(v) => setDate(v)} />
                <Button appearance="primary" isDisabled={busy || !date || date === data.received.date} onClick={async () => { if (await onReceived(date)) setChanging(false); }}>Use this date</Button>
                <Button appearance="subtle" onClick={() => { setDate(data.received.date); setChanging(false); }}>Cancel</Button>
              </Inline>
            </Stack>
          ) : (
            <Inline space="space.100" alignBlock="center" shouldWrap>
              <Text>{`Received ${data.received.label}`}</Text>
              <Button spacing="compact" onClick={() => setChanging(true)}>Change received date</Button>
            </Inline>
          )}
          {data.law.tracks.length ? (
            <Stack space="space.050">
              <Label labelFor="rd-track">Handled as</Label>
              <Select inputId="rd-track" options={trackOptions} value={trackOptions.find((o) => o.value === (data.law.track || ''))} onChange={(o) => onTrack(o.value)} isDisabled={busy} />
            </Stack>
          ) : null}
          <Stack space="space.050">
            {data.law.sourceUrl ? <Link href={data.law.sourceUrl} openNewTab>{`Read ${data.law.name}`}</Link> : null}
            <Text size="small" color="color.text.subtlest">{data.law.verify ? `${data.law.verifyNote || 'Confirm this rule applies to your office.'} Not legal advice.` : 'Not legal advice.'}</Text>
          </Stack>
        </Stack>
      </ModalBody>
      <ModalFooter><Button appearance="primary" onClick={onClose}>Done</Button></ModalFooter>
    </Modal>
  );
}

function ExtendModal({ data, onClose, onDone }) {
  const [reason, setReason] = useState('');
  const [until, setUntil] = useState('');
  const [preview, setPreview] = useState(null);
  const [text, setText] = useState('');
  const [edited, setEdited] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const refresh = async (r, u) => {
    setBusy(true);
    const p = await invoke('panel.previewExtension', { reason: r, until: u || undefined });
    setBusy(false);
    if (p?.error) { setError(p.error); return; }
    setError(null);
    setPreview(p);
    if (!edited) setText(p.text || '');
  };
  useEffect(() => { refresh('', ''); }, []);
  const send = async () => {
    setBusy(true);
    // Unless the clerk edited the notice, the server writes it from the reason as it is now (the preview may be a
    // keystroke behind when Send is pressed straight from the reason field).
    const r = await invoke('panel.sendExtension', { reason, until: until || undefined, text: edited ? text : undefined });
    setBusy(false);
    if (r?.error) { setError(r.error); return; }
    onDone(r);
  };
  return (
    <Modal onClose={onClose} width="large">
      <ModalHeader><ModalTitle>Extend the deadline</ModalTitle></ModalHeader>
      <ModalBody>
        <Stack space="space.200">
          {data.law.extension?.notice ? (
            <Stack space="space.0">
              <Text color="color.text.subtle">{data.law.extension.notice}</Text>
              {data.law.extension.citation ? <Text size="small" color="color.text.subtlest">{data.law.extension.citation}</Text> : null}
            </Stack>
          ) : null}
          <Stack space="space.050">
            <Label labelFor="rd-reason">Reason</Label>
            <Textfield id="rd-reason" value={reason} placeholder="for example: the records must be collected from another office" onChange={(e) => setReason(e.target.value)} onBlur={() => refresh(reason, until)} />
          </Stack>
          {preview?.needsDate ? (
            <Stack space="space.050">
              <Label labelFor="rd-until">We will respond by</Label>
              <DatePicker id="rd-until" value={until} onChange={(v) => { setUntil(v); refresh(reason, v); }} />
            </Stack>
          ) : null}
          {error ? <SectionMessage appearance="warning"><Text>{error}</Text></SectionMessage> : null}
          {preview && !preview.applied && !preview.needsDate ? <SectionMessage appearance="warning"><Text>{preview.step}</Text></SectionMessage> : null}
          {preview?.applied ? (
            <Stack space="space.100">
              <Text weight="semibold">{`New due date: ${preview.newDueLabel}`}</Text>
              <TextArea value={text} minimumRows={9} onChange={(e) => { setText(e.target.value); setEdited(true); }} />
              <Text size="small" color="color.text.subtle">{edited ? 'Sent as a public reply in your name. You edited the notice, so changing the reason no longer rewrites it.' : 'Sent as a public reply in your name.'}</Text>
            </Stack>
          ) : null}
        </Stack>
      </ModalBody>
      <ModalFooter>
        <Button appearance="subtle" onClick={onClose}>Cancel</Button>
        <Button appearance="primary" isDisabled={busy || !preview?.applied || !text.trim()} onClick={send}>Send notice</Button>
      </ModalFooter>
    </Modal>
  );
}

// ---- Search task view --------------------------------------------------------------------------------------------

// Text ignores line breaks, so a letter is drawn a paragraph, and a line, at a time.
function Letter({ text }) {
  return (
    <Stack space="space.150">
      {String(text || '').split(/\n{2,}/).map((para, i) => (
        <Stack key={i} space="space.0">
          {para.split('\n').map((line, j) => <Text key={j}>{line}</Text>)}
        </Stack>
      ))}
    </Stack>
  );
}

function ReleaseModal({ data, onClose, onDone }) {
  const [publish, setPublish] = useState(data.readingRoom);
  const [title, setTitle] = useState(data.label || '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const go = async () => {
    setBusy(true);
    const r = await invoke('panel.release', { publish, title });
    setBusy(false);
    if (r?.error) { setError(r.error); return; }
    onDone(r);
  };
  return (
    <Modal onClose={onClose} width="large">
      <ModalHeader><ModalTitle>{`Release to ${data.previews.length} request${data.previews.length === 1 ? '' : 's'}`}</ModalTitle></ModalHeader>
      <ModalBody>
        <Stack space="space.200">
          <Text color="color.text.subtle">Each requester gets their own reply with the attached files.</Text>
          {data.files.length === 0 ? <SectionMessage appearance="warning"><Text>No files are attached to this task. Attach the records first, or send the reply without files.</Text></SectionMessage> : null}
          {data.previews.map((p) => (
            <Stack key={p.issueKey} space="space.050">
              <Inline space="space.100">{issueLink(p.issueKey)}</Inline>
              <Box xcss={cardStyle}><Letter text={p.text} /></Box>
            </Stack>
          ))}
          {data.readingRoom ? (
            <Stack space="space.100">
              <Checkbox isChecked={publish} label="Publish in the reading room" onChange={(e) => setPublish(e.target.checked)} />
              {publish ? (
                <Stack space="space.050">
                  <Label labelFor="rd-title">Page title</Label>
                  <Textfield id="rd-title" value={title} onChange={(e) => setTitle(e.target.value)} />
                </Stack>
              ) : null}
            </Stack>
          ) : <Text size="small" color="color.text.subtle">To publish released records, add a reading room in Space settings → One Search.</Text>}
          {error ? <SectionMessage appearance="error"><Text>{error}</Text></SectionMessage> : null}
        </Stack>
      </ModalBody>
      <ModalFooter>
        <Button appearance="subtle" onClick={onClose}>Cancel</Button>
        <Button appearance="primary" isDisabled={busy} onClick={go}>{busy ? 'Releasing…' : 'Release'}</Button>
      </ModalFooter>
    </Modal>
  );
}

function SearchTask({ data, reload }) {
  const [open, setOpen] = useState(false);
  const pending = data.waiting.filter((w) => !w.released && !w.closed && w.exists);
  const attached = data.files.length > 0;
  const step = (id, label, status) => ({ id, label, percentageComplete: status === 'visited' ? 100 : 0, status });
  return (
    <Stack space="space.200">
      <Stack space="space.050">
        <Heading size="small">{data.label}</Heading>
        {data.dueLabel ? <Text color="color.text.subtle">{`Due ${data.dueLabel}, the earliest of its requests`}</Text> : null}
      </Stack>
      <ProgressTracker
        label="Search progress"
        spacing="compact"
        items={[
          step('attach', 'Attach files', attached || !pending.length ? 'visited' : 'current'),
          step('release', 'Release', !pending.length ? 'visited' : attached ? 'current' : 'unvisited'),
          step('done', 'Done', pending.length ? 'unvisited' : 'visited'),
        ]}
      />
      <Box xcss={actionStyle}>
        <Stack space="space.100">
          {attached ? data.files.map((f) => <Inline key={f.id} space="space.075" alignBlock="center"><Icon glyph="attachment" label="" size="small" /><Text>{f.filename}</Text></Inline>) : <Text color="color.text.subtle">Attach the records to this task.</Text>}
          {pending.length
            ? <Button appearance="primary" shouldFitContainer onClick={() => setOpen(true)}>{`Release to ${pending.length} request${pending.length === 1 ? '' : 's'}`}</Button>
            : <Text color="color.text.success">Every request has these records.</Text>}
          {data.page ? <Inline space="space.050"><Text size="small">Published:</Text><Link href={data.page.url} openNewTab>{data.page.title}</Link></Inline> : null}
        </Stack>
      </Box>
      <Stack space="space.100">
        <Heading size="xsmall">{`${data.waiting.length} request${data.waiting.length === 1 ? '' : 's'}, one search`}</Heading>
        {data.waiting.map((w) => (
          <Inline key={w.issueKey} spread="space-between" alignBlock="center">
            <Stack space="space.0">
              <Inline space="space.050">{issueLink(w.issueKey)}<Text size="small" color="color.text.subtle">{`item ${w.n}`}</Text></Inline>
              <Text size="small" color="color.text.subtlest">{w.dueLabel}</Text>
            </Stack>
            <Box>{w.released ? <Lozenge appearance="success">Released</Lozenge> : w.closed ? <Lozenge>Closed</Lozenge> : <Lozenge appearance={w.tone}>{w.daysLabel || 'Open'}</Lozenge>}</Box>
          </Inline>
        ))}
      </Stack>
      <ModalTransition>
        {open ? <ReleaseModal data={data} onClose={() => setOpen(false)} onDone={(r) => { setOpen(false); flag(r.message || 'Released'); reload(r); }} /> : null}
      </ModalTransition>
    </Stack>
  );
}

// ---- Request view ----------------------------------------------------------------------------------------------------

// A Pressable is a <button>, which centres its text unless told otherwise: every Text here aligns to the start.
// Text is a <p> by default and Jira gives every <p> a top margin; a <button> should hold spans anyway.
function ItemRow({ item, onOpen }) {
  const ref = item.source || item.partial;
  return (
    <Pressable onClick={onOpen} xcss={rowStyle}>
      <Stack space="space.050">
        <Inline spread="space-between" alignBlock="start" space="space.100">
          <Text as="span" weight="medium" maxLines={2} align="start">{`${item.n}. ${item.title}`}</Text>
          <Box><Lozenge appearance={toneOf(item)}>{item.outcomeLabel}</Lozenge></Box>
        </Inline>
        {item.outcome === 'published' && ref ? <Text as="span" size="small" color="color.text.subtle" align="start" maxLines={1}>{ref.title}</Text> : null}
        {(item.outcome === 'search' || item.outcome === 'shared') && item.partial ? <Text as="span" size="small" color="color.text.subtle" align="start" maxLines={2}>{item.partlyPublished ? `${item.partial.title} · the rest needs a search` : `Part published: ${item.partial.title}`}</Text> : null}
        {item.outcome === 'shared' && item.shared ? <Text as="span" size="small" color="color.text.subtle" align="start">{`Same records as ${item.shared.issueKey} item ${item.shared.n}`}</Text> : null}
        {item.sharedBy?.length ? <Text as="span" size="small" color="color.text.subtle" align="start">{`Also asked in ${item.sharedBy.map((s) => s.issueKey).join(', ')}`}</Text> : null}
        {item.outcome === 'clarify' ? <Text as="span" size="small" color="color.text.subtle" align="start" maxLines={2}>{item.question}</Text> : null}
        {item.outcome === 'done' && item.doneNote ? <Text as="span" size="small" color="color.text.subtle" align="start" maxLines={2}>{item.doneNote}</Text> : null}
        {item.searchTask ? <Text as="span" size="small" color="color.text.subtle" align="start">{`Search task ${item.searchTask}`}</Text> : null}
      </Stack>
    </Pressable>
  );
}

function MoreMenu({ actions }) {
  const [open, setOpen] = useState(false);
  return (
    <Popup
      isOpen={open}
      onClose={() => setOpen(false)}
      placement="bottom-end"
      content={() => (
        <Box xcss={menuStyle}>
          <Stack>
            {actions.map((a) => <Pressable key={a.label} xcss={menuRow} onClick={() => { setOpen(false); a.run(); }}><Text as="span" align="start">{a.label}</Text></Pressable>)}
          </Stack>
        </Box>
      )}
      trigger={() => <Button appearance="subtle" iconAfter="chevron-down" isSelected={open} onClick={() => setOpen(!open)}>More</Button>}
    />
  );
}

function Request({ data, setData, reload, startTour }) {
  const [modal, setModal] = useState(null);
  const [busy, setBusy] = useState(false);
  const run = async (fn, payload, success) => {
    setBusy(true);
    const r = await invoke(fn, payload);
    setBusy(false);
    if (r?.error) { flag(r.error, 'error'); return null; }
    if (r?.kind) setData(r);
    if (success || r?.message) flag(r?.message || success);
    try { await view.refresh(); } catch (e) { /* not every view supports refresh */ }
    return r;
  };
  if (data.stopped) {
    return (
      <Stack space="space.150">
        <Text color="color.text.subtle">One Search is off for this request.</Text>
        <Button appearance="primary" onClick={() => run('panel.resume', {}, 'One Search is preparing this request again.')} isDisabled={busy}>Turn on for this request</Button>
      </Stack>
    );
  }
  const d = data.due;
  const item = modal?.type === 'item' ? data.items.find((i) => i.id === modal.id) : null;
  return (
    <Stack space="space.250">
      <Stack space="space.100">
        <Inline spread="space-between" alignBlock="center" space="space.100">
          <Heading size="small">{d.label}</Heading>
          {d.note ? <Box><Lozenge appearance={d.tone}>{d.note}</Lozenge></Box> : null}
        </Inline>
        <ClockStrip clock={data.clock} tone={d.tone} />
        <Inline space="space.075" shouldWrap alignBlock="center">
          <Text size="small" color="color.text.subtle">{`${data.law.name} · ${data.law.citation}${data.law.trackLabel ? ` · ${data.law.trackLabel}` : ''}`}</Text>
          <Pressable xcss={linkStyle} onClick={() => setModal({ type: 'deadline' })}><Text as="span" size="small" color="color.link">How it’s counted</Text></Pressable>
        </Inline>
        {d.originalLabel ? <Text size="small" color="color.text.subtlest">{`Extended · ${d.originalLabel.replace(/^O/, 'o')}`}</Text> : null}
        {d.fieldDiffers ? <Text size="small" color="color.text.warning">{`The Due date field says ${d.fieldValue}; the legal due date is ${d.date}.`}</Text> : null}
        {d.fieldError ? <Text size="small" color="color.text.warning">{d.fieldError}</Text> : null}
      </Stack>

      <ProgressTracker
        label="Where this request is"
        spacing="compact"
        items={data.journey.map((x) => ({ id: x.id, label: x.label, status: x.status, percentageComplete: x.status === 'visited' ? 100 : 0 }))}
      />

      <Box xcss={actionStyle}>
        <Stack space="space.100">
          <Heading size="xsmall">{data.stageLabel}</Heading>
          <Text color="color.text.subtle">{data.nextStep}</Text>
          {data.lastReply ? (
            <Stack space="space.050">
              <Text size="small" weight="semibold">{`Requester replied ${data.lastReply.label}`}</Text>
              <Box xcss={quoteStyle}><Text size="small" maxLines={4}>{data.lastReply.text}</Text></Box>
            </Stack>
          ) : null}
          {data.reply.sendable ? <Button appearance={data.sent.length && data.stage === 'searching' ? 'default' : 'primary'} shouldFitContainer onClick={() => setModal({ type: 'reply' })} isDisabled={busy}>Review reply</Button> : null}
          {data.sent.length ? <Text size="small" color="color.text.subtlest">{`Last sent ${data.sent[data.sent.length - 1].label}`}</Text> : null}
        </Stack>
      </Box>

      <Stack space="space.100">
        <Heading size="xsmall">{`${data.items.length} item${data.items.length === 1 ? '' : 's'}`}</Heading>
        {data.items.length > 1 ? <MixBar mix={data.mix} /> : null}
        {data.truncated ? <SectionMessage appearance="warning"><Text>{data.truncated}</Text></SectionMessage> : null}
        <Stack space="space.0">
          {data.items.map((it) => <ItemRow key={it.id} item={it} onOpen={() => setModal({ type: 'item', id: it.id })} />)}
        </Stack>
      </Stack>

      {data.links.length ? (
        <Inline space="space.050" shouldWrap alignBlock="center">
          <Text size="small" color="color.text.subtle">Shares records with</Text>
          {data.links.map((k) => <Box key={k}>{issueLink(k)}</Box>)}
        </Inline>
      ) : null}

      {data.instructions?.length ? (
        <Stack space="space.025">
          <Text size="small" weight="semibold">Requester’s notes</Text>
          {data.instructions.map((t, i) => <Text key={i} size="small">{t}</Text>)}
        </Stack>
      ) : null}

      <Inline spread="space-between" alignBlock="center">
        <Text size="small" color="color.text.subtlest">{data.preparing ? 'Updating…' : `Prepared ${ago(data.preparedAt)}`}</Text>
        <Inline space="space.050">
          {data.canExtend ? <Button appearance="subtle" onClick={() => setModal({ type: 'extend' })} isDisabled={busy}>Extend</Button> : null}
          <MoreMenu
            actions={[
              { label: 'Prepare again', run: () => run('panel.prepareAgain', {}, 'Preparing again…').then(() => reload()) },
              { label: 'Stop for this request', run: () => run('panel.stop', {}, 'One Search stopped for this request.') },
              { label: 'Take the tour', run: startTour },
            ]}
          />
        </Inline>
      </Inline>

      <ModalTransition>
        {modal?.type === 'reply' ? (
          <ReplyModal
            data={data}
            busy={busy}
            onClose={() => setModal(null)}
            onSave={async (text) => { const r = await run('panel.saveReply', { text }, 'Draft saved'); if (r) setModal(null); }}
            onSend={async (text) => { const r = await run('panel.sendReply', { text }); if (r) setModal(null); }}
          />
        ) : null}
        {item ? (
          <ItemModal
            item={item}
            busy={busy}
            onClose={() => setModal(null)}
            onCreateTask={async () => {
              setBusy(true);
              const r = await invoke('panel.createSearchTask', { askId: item.id });
              setBusy(false);
              if (r?.error) { flag(r.error, 'error'); return; }
              if (r?.view) setData(r.view);
              flag(r.existed ? `Already searched in ${r.taskKey}` : `Search task ${r.taskKey} created`);
            }}
            onSave={async ({ outcome, text, question }) => {
              let r = null;
              if (text.trim() !== item.text || (outcome === 'clarify' && question.trim() !== (item.question || ''))) {
                r = await run('panel.editItem', { askId: item.id, text: text.trim() !== item.text ? text : undefined, question: outcome === 'clarify' ? question : undefined });
                if (!r) return;
              }
              if (outcome !== item.outcome && (!r || r.items?.find((x) => x.id === item.id)?.outcome !== outcome)) {
                r = await run('panel.setOutcome', { askId: item.id, outcome });
                if (!r) return;
              }
              setModal(null);
            }}
          />
        ) : null}
        {modal?.type === 'deadline' ? (
          <DeadlineModal
            data={data}
            busy={busy}
            onClose={() => setModal(null)}
            onReceived={(date) => run('panel.setReceived', { date }, 'Received date updated')}
            onTrack={(track) => run('panel.setTrack', { track }, 'Updated')}
          />
        ) : null}
        {modal?.type === 'extend' ? (
          <ExtendModal data={data} onClose={() => setModal(null)} onDone={(r) => { setModal(null); if (r?.kind) setData(r); flag(r?.message || 'Extension sent'); }} />
        ) : null}
      </ModalTransition>
    </Stack>
  );
}

const TOUR = [
  {
    title: 'The legal due date, counted for you',
    text: 'Each box is a day that counts. Weekends and holidays are skipped, and How it’s counted shows the rule behind it.',
    picture: <ClockStrip clock={{ skips: [], used: 1, total: 5, days: [['Mon', 'received'], ['Tue', 'past'], ['Wed', 'today'], ['Thu', 'left'], ['Fri', 'left'], ['Mon', 'left']].map(([dow, state], i) => ({ date: String(i), dow, num: [7, 8, 9, 10, 11, 14][i], state, due: i === 5, gap: i === 5 })) }} />,
  },
  {
    title: 'Every item, already checked',
    text: 'The letter is split into items. Each shows whether it is published, shared with another request, or needs a search. Select one to see why or change it.',
    picture: (
      <Stack space="space.100">
        <MixBar mix={[{ key: 'published', n: 1 }, { key: 'shared', n: 1 }, { key: 'search', n: 1 }]} />
        <Inline space="space.100" alignInline="center"><Lozenge appearance="success">Published</Lozenge><Lozenge appearance="new">Shared</Lozenge><Lozenge appearance="inprogress">Search</Lozenge></Inline>
      </Stack>
    ),
  },
  {
    title: 'Review the reply, then send',
    text: 'A reply is drafted from the items. Nothing goes to the requester until you send it.',
    picture: <Button appearance="primary" shouldFitContainer>Review reply</Button>,
  },
];

function App() {
  const tour = useTour();
  const [data, setData] = useState(null);
  const timer = useRef(null);
  const load = async () => {
    const r = await invoke('panel.load');
    setData(r);
    return r;
  };
  useEffect(() => {
    load().then((r) => tour.firstRun(r?.tour && r.kind === 'request' && !r.stopped));
    return () => clearTimeout(timer.current);
  }, []);
  useEffect(() => {
    clearTimeout(timer.current);
    if (data && (data.preparing || data.prepared === false) && !data.error) {
      timer.current = setTimeout(load, 4000);
    }
  }, [data]);

  if (!data) return <Spinner label="Loading One Search" />;
  if (data.error) return <SectionMessage appearance="error"><Text>{data.error}</Text></SectionMessage>;
  if (data.kind === 'off') return <Text color="color.text.subtle">One Search is off in this project. An admin can turn it on in Space settings → One Search.</Text>;
  if (data.kind === 'subtask') return <Text color="color.text.subtle">Open the parent request to use One Search.</Text>;
  if (data.kind === 'search') return <SearchTask data={data} reload={(r) => (r?.kind ? setData(r) : load())} />;
  if (!data.prepared) {
    return (
      <Inline space="space.100" alignBlock="center">
        <Spinner size="small" label="Preparing" />
        <Text color="color.text.subtle">Preparing this request…</Text>
      </Inline>
    );
  }
  return (
    <>
      <Request data={data} setData={setData} reload={load} startTour={tour.start} />
      <ModalTransition>{tour.open ? <Tour steps={TOUR} onClose={tour.close} /> : null}</ModalTransition>
    </>
  );
}

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
