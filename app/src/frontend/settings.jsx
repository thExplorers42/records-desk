import React, { useEffect, useState } from 'react';
import ForgeReconciler, {
  Box, Button, ButtonGroup, Code, DatePicker, DynamicTable, EmptyState, Heading, HelperMessage, Icon, Inline, Label, Link,
  Lozenge, Modal, ModalBody, ModalFooter, ModalHeader, ModalTitle, ModalTransition, Pressable, ProgressBar,
  ProgressTracker, SectionMessage, Select, Spinner, Stack, Tab, TabList, TabPanel, Tabs, TagGroup, Tag, Text, Textfield,
  Toggle, xcss,
} from '@forge/react';
import { invoke } from '@forge/bridge';
import { Card, Tour, flag, useTour } from './kit.jsx';

const pane = xcss({ paddingBlock: 'space.300', width: '100%', maxWidth: '760px' });
const hero = xcss({ padding: 'space.300', borderRadius: 'radius.large', backgroundColor: 'elevation.surface.sunken' });
const linkStyle = xcss({ padding: 'space.0', backgroundColor: 'color.background.neutral.subtle' });
const field = xcss({ width: '100%', maxWidth: '420px' });
const fact = xcss({ width: '30%', minWidth: '180px', flexGrow: 1 });

const TIMEZONES = ['America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles', 'America/Anchorage', 'Pacific/Honolulu', 'Europe/London', 'Europe/Dublin', 'Asia/Kolkata', 'Australia/Sydney', 'UTC'].map((z) => ({ label: z, value: z }));

const DISCLAIMER = "This site provides applications using data that has been modified for use from its original source, www.cityofchicago.org, the official website of the City of Chicago. The City of Chicago makes no claims as to the content, accuracy, timeliness, or completeness of any of the data provided at this site. The data provided at this site is subject to change at any time. It is understood that the data provided at this site is being used at one's own risk.";
const ATTRIBUTION = 'Request texts and dataset descriptions come from the City of Chicago FOIA Request Logs and the Chicago Data Portal (data.cityofchicago.org). Requester names were removed. One Search is not affiliated with the City of Chicago.';

/** Call a resolver; a returned { error } becomes a thrown Error with the message the backend wrote for people. */
async function call(fn, payload) {
  const r = await invoke(fn, payload);
  if (r?.error) throw new Error(r.error);
  return r;
}

/** Reading-room pages and sample requests are created a few per call (each call must finish within 25 seconds). */
async function untilDone(fn, onStep) {
  for (let i = 0; i < 12; i += 1) {
    const r = await call(fn, {});
    if (onStep) onStep(r);
    if (!r.remaining) return r;
  }
  throw new Error('This is taking longer than expected. Run it again to continue where it stopped.');
}

const STEP_ORDER = ['enable', 'room', 'seed', 'load'];

/** Not set up yet: one button, and the four steps it runs. */
function Setup({ data, progress, onSetup, onLetter, onAbout, busy }) {
  const s = data.settings;
  const done = progress?.step === 'done';
  const running = progress && !['done', 'error'].includes(progress.step);
  const at = progress?.step === 'error' ? progress.failed : progress?.step;
  const already = {
    enable: s.enabled,
    room: Boolean(s.readingRoom) || !data.confluence,
    seed: data.sources.count > 0,
    load: data.sampleLoaded >= data.sampleTotal,
  };
  const label = { enable: 'Turn on', room: 'Reading room', seed: 'Published records', load: 'Example requests' };
  const items = STEP_ORDER.map((id) => {
    const status = done || already[id] || (at && STEP_ORDER.indexOf(at) > STEP_ORDER.indexOf(id)) ? 'visited' : at === id ? 'current' : 'unvisited';
    return { id, label: label[id], status, percentageComplete: status === 'visited' ? 100 : 0 };
  });
  const [n, of] = String(progress?.detail || '').split(' of ').map(Number);
  return (
    <Box xcss={hero}>
      <Stack space="space.300">
        <Stack space="space.050">
          <Heading size="medium">{done ? 'One Search is ready' : `Set up One Search in ${data.project.key}`}</Heading>
          <Text color="color.text.subtle">
            {done
              ? `${data.sampleTotal} requests are being prepared. Open Queues → One Search to see what is due.`
              : `Adds a reading room with ${data.datasetTotal} published datasets and ${data.sampleTotal} example requests. Takes about a minute.`}
          </Text>
        </Stack>
        <ProgressTracker label="Setup progress" items={items} />
        {running && of ? <Stack space="space.050"><ProgressBar value={n / of} ariaLabel={`${label[at]}: ${progress.detail}`} /><Text size="small" color="color.text.subtle">{`${label[at]}: ${progress.detail}`}</Text></Stack> : null}
        {progress?.step === 'error' ? <SectionMessage appearance="error" title="Setup stopped"><Text>{progress.error}</Text><Text>Set up again to continue where it stopped.</Text></SectionMessage> : null}
        <Inline space="space.150" alignBlock="center" shouldWrap>
          {done
            ? <Button appearance="primary" iconBefore="email" isDisabled={Boolean(busy)} onClick={onLetter}>{busy === 'letter' ? 'Sending…' : 'Send a test request'}</Button>
            : <Button appearance="primary" isDisabled={running || Boolean(busy)} onClick={onSetup}>{running ? 'Setting up…' : 'Set up with example data'}</Button>}
          <Pressable xcss={linkStyle} onClick={onAbout}><Text as="span" size="small" color="color.link">About the example data</Text></Pressable>
        </Inline>
      </Stack>
    </Box>
  );
}

function AboutData({ onClose }) {
  return (
    <Modal onClose={onClose} width="medium">
      <ModalHeader><ModalTitle>About the example data</ModalTitle></ModalHeader>
      <ModalBody><Stack space="space.150"><Text>{ATTRIBUTION}</Text><Text size="small" color="color.text.subtle">{DISCLAIMER}</Text></Stack></ModalBody>
      <ModalFooter><Button appearance="primary" onClick={onClose}>Close</Button></ModalFooter>
    </Modal>
  );
}

function Fact({ glyph, label, value }) {
  return (
    <Box xcss={fact}>
      <Card>
        <Stack space="space.075">
          <Inline space="space.075" alignBlock="center"><Icon glyph={glyph} label="" color="color.icon.subtle" /><Text size="small" color="color.text.subtle">{label}</Text></Inline>
          <Text weight="semibold">{value}</Text>
        </Stack>
      </Card>
    </Box>
  );
}

const Field = ({ label, id, help, children }) => (
  <Box xcss={field}>
    <Stack space="space.050">
      <Label labelFor={id}>{label}</Label>
      {children}
      {help ? <HelperMessage>{help}</HelperMessage> : null}
    </Stack>
  </Box>
);

const JQL = [
  ['recordsStage = ready', 'A reply is ready to send'],
  ['recordsStage = waiting', 'Waiting for the requester'],
  ['recordsOutcome = shared', 'Shares a search with another request'],
  ['recordsOutcome = published', 'Has items already published'],
  ['recordsDue <= 5d', 'Due within 5 days'],
];

const TOUR = [
  {
    title: 'Pick the law, get the due dates',
    text: 'Choose your jurisdiction and office hours under General. Every request gets a due date from that rule, with holidays counted.',
    picture: <ProgressTracker items={[{ id: 'a', label: 'Received', status: 'visited', percentageComplete: 100 }, { id: 'b', label: 'Counted', status: 'visited', percentageComplete: 100 }, { id: 'c', label: 'Due', status: 'current', percentageComplete: 0 }]} />,
  },
  {
    title: 'Connect a reading room',
    text: 'The reading room is a Confluence space of published records. New requests are checked against it, so what is already public is answered with a link.',
    picture: <Inline space="space.100" alignInline="center" alignBlock="center"><Icon glyph="book-with-bookmark" label="" /><Text>→</Text><Lozenge appearance="success">Published</Lozenge></Inline>,
  },
  {
    title: 'Work from Queues',
    text: 'Day to day, open Queues → One Search to see what is due, or any request to see its One Search panel.',
    picture: <Inline alignInline="center"><Lozenge appearance="inprogress">Queues → One Search</Lozenge></Inline>,
  },
];

function App() {
  const tour = useTour();
  const [about, setAbout] = useState(false);
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState(null);
  const [progress, setProgress] = useState(null);
  const [office, setOffice] = useState('');
  const [closure, setClosure] = useState('');
  const [spaceKey, setSpaceKey] = useState('');

  const load = async () => {
    const r = await invoke('settings.load');
    setData(r);
    if (r?.settings) setOffice(r.settings.office || '');
    return r;
  };
  useEffect(() => { load().then((r) => tour.firstRun(r?.tour)); }, []);

  const run = async (name, fn, payload, after) => {
    setBusy(name);
    const r = await invoke(fn, payload);
    setBusy(null);
    if (r?.error) { flag(r.error, 'error'); return null; }
    if (r?.message) flag(r.message);
    if (r?.settings) setData((d) => ({ ...d, settings: r.settings }));
    if (after) await after(r);
    return r;
  };

  // A long step with progress in its button: reading-room pages or sample requests, a few per call.
  const runChunked = async (name, fn, label) => {
    setBusy(name);
    try {
      const r = await untilDone(fn, (x) => setBusy(`${name}:${label(x)}`));
      if (r?.message) flag(r.message);
    } catch (e) {
      flag(e.message, 'error');
    }
    setBusy(null);
    await load();
  };

  const setup = async () => {
    let step = 'enable';
    try {
      setProgress({ step });
      let current = data;
      if (!current.settings.enabled) await call('settings.enable', { enabled: true });
      step = 'room';
      setProgress({ step });
      if (current.confluence && !current.settings.readingRoom) await call('settings.setupReadingRoom', { create: true });
      step = 'seed';
      setProgress({ step, detail: `0 of ${current.datasetTotal}` });
      await untilDone('settings.seedReadingRoom', (r) => setProgress({ step, detail: `${r.total - r.remaining} of ${r.total}` }));
      step = 'load';
      current = await load();
      setProgress({ step, detail: `${current.sampleLoaded} of ${current.sampleTotal}` });
      await untilDone('settings.loadSample', (r) => setProgress({ step, detail: `${r.total} of ${current.sampleTotal}` }));
      await load();
      setProgress({ step: 'done' });
    } catch (e) {
      await load().catch(() => {});
      setProgress({ step: 'error', failed: step, error: e.message });
    }
  };

  if (!data) return <Spinner label="Loading" />;
  if (data.error) return <SectionMessage appearance="error"><Text>{data.error}</Text></SectionMessage>;
  const s = data.settings;
  const law = data.jurisdictions.find((j) => j.id === s.jurisdiction) || data.jurisdictions[0];
  const lawOptions = data.jurisdictions.map((j) => ({ label: j.label, value: j.id }));
  const save = (patch, msg) => run('save', 'settings.save', patch, null).then((r) => { if (r && msg) flag(msg); });
  const setUp = s.enabled && data.sources.count > 0;
  const label = (prefix) => (busy?.startsWith(`${prefix}:`) ? busy.slice(prefix.length + 1) : null);

  const working = Boolean(busy);
  const setupRunning = Boolean(progress && progress.step !== 'done' && progress.step !== 'error');
  const closures = s.closures || [];
  const loadMore = data.sampleLoaded < data.sampleTotal;

  return (
    <Stack space="space.300">
      <Inline spread="space-between" alignBlock="center" shouldWrap space="space.100">
        <Inline space="space.100" alignBlock="center">
          <Toggle id="rd-enabled" isChecked={s.enabled} isDisabled={busy === 'enable'} onChange={() => run('enable', 'settings.enable', { enabled: !s.enabled }, load)} />
          <Label labelFor="rd-enabled">{s.enabled ? 'On: new requests are prepared as they arrive' : 'Off'}</Label>
        </Inline>
        <ButtonGroup label="Page actions">
          {setUp ? <Button iconBefore="refresh" isDisabled={working} onClick={() => run('prepare', 'settings.prepareOpen', {})}>Prepare open requests again</Button> : null}
          <Button appearance="subtle" onClick={tour.start}>Take the tour</Button>
        </ButtonGroup>
      </Inline>

      {!setUp || progress ? (
        <Setup data={data} progress={progress} busy={busy} onSetup={setup} onLetter={() => run('letter', 'settings.sendSampleLetter', {})} onAbout={() => setAbout(true)} />
      ) : null}

      <Tabs id="rd-settings">
        <TabList>
          <Tab>General</Tab>
          <Tab>Reading room</Tab>
          <Tab>Queues and filters</Tab>
          <Tab>Example data</Tab>
        </TabList>

        <TabPanel>
          <Box xcss={pane}>
            <Stack space="space.400">
              <Stack space="space.200">
                <Heading size="small">Law</Heading>
                <Field label="Jurisdiction" id="rd-law">
                  <Select inputId="rd-law" options={lawOptions} value={lawOptions.find((o) => o.value === s.jurisdiction)} onChange={(o) => save({ jurisdiction: o.value }, 'Law updated. Prepare open requests again to apply it.')} />
                </Field>
                <Inline space="space.150" rowSpace="space.150" shouldWrap alignBlock="stretch">
                  <Fact glyph="calendar" label="Response" value={law.rule} />
                  <Fact glyph="comment" label="Questions" value={law.clarification} />
                  <Fact glyph="clock" label="Extension" value={law.extension} />
                </Inline>
                <Stack space="space.050">
                  {law.sourceUrl ? <Link href={law.sourceUrl} openNewTab>Read the statute</Link> : null}
                  <Text size="small" color="color.text.subtlest">{law.verify ? `${law.verifyNote || 'Confirm this rule applies to your office.'} Not legal advice.` : 'Not legal advice.'}</Text>
                </Stack>
              </Stack>

              <Stack space="space.200">
                <Heading size="small">Office</Heading>
                <Field label="Office name" id="rd-office" help="Signs every reply.">
                  <Inline space="space.100">
                    <Textfield id="rd-office" value={office} onChange={(e) => setOffice(e.target.value)} />
                    <Button isDisabled={!office.trim() || office === s.office || busy === 'save'} onClick={() => save({ office: office.trim() }, 'Saved')}>Save</Button>
                  </Inline>
                </Field>
                <Field label="Time zone" id="rd-tz">
                  <Select inputId="rd-tz" options={TIMEZONES} value={TIMEZONES.find((o) => o.value === s.timezone) || { label: s.timezone, value: s.timezone }} onChange={(o) => save({ timezone: o.value }, 'Saved')} />
                </Field>
                <Field label="Office closures" id="rd-closure" help="Public holidays are already counted.">
                  <Inline space="space.100" alignBlock="center">
                    <DatePicker id="rd-closure" value={closure} placeholder="Choose a date" onChange={(v) => setClosure(v)} />
                    <Button isDisabled={!closure} onClick={() => { save({ closures: [...closures, { date: closure, name: 'Office closed' }] }, 'Closure added'); setClosure(''); }}>Add</Button>
                  </Inline>
                </Field>
                {closures.length ? (
                  <TagGroup>
                    {closures.map((c) => <Tag key={c.date} text={c.date} removeButtonLabel={`Remove ${c.date}`} onAfterRemoveAction={() => save({ closures: closures.filter((x) => x.date !== c.date) }, 'Closure removed')} />)}
                  </TagGroup>
                ) : null}
              </Stack>

              <Stack space="space.200">
                <Heading size="small">AI assistance</Heading>
                <Inline space="space.100" alignBlock="center">
                  <Toggle id="rd-ai" isChecked={s.ai !== false} onChange={() => save({ ai: !(s.ai !== false) }, 'Saved')} />
                  <Label labelFor="rd-ai">Read letters and check matches with Atlassian-hosted AI</Label>
                </Inline>
                <HelperMessage>Off: items and matches come from rules only.</HelperMessage>
              </Stack>
              {data.otherProjects.length ? <Text size="small" color="color.text.subtle">{`Also on in ${data.otherProjects.join(', ')}. Requests for the same records are matched across projects.`}</Text> : null}
            </Stack>
          </Box>
        </TabPanel>

        <TabPanel>
          <Box xcss={pane}>
            {s.readingRoom ? (
              <Card title={s.readingRoom.name} aside={<Lozenge appearance="success">Connected</Lozenge>}>
                <Stack space="space.200">
                  <Text>{`${data.sources.count} published record${data.sources.count === 1 ? '' : 's'} checked against every new request.`}</Text>
                  <Inline space="space.100" shouldWrap alignBlock="center">
                    <Button iconBefore="refresh" isDisabled={working || setupRunning} onClick={() => run('refresh', 'settings.refreshReadingRoom', {}, load)}>{busy === 'refresh' ? 'Checking…' : 'Check for new pages'}</Button>
                    {s.readingRoom.url ? <Link href={s.readingRoom.url} openNewTab>Open in Confluence</Link> : null}
                  </Inline>
                </Stack>
              </Card>
            ) : data.confluence ? (
              <Stack space="space.200">
                <EmptyState
                  header="No reading room yet"
                  description="A Confluence space of published records. New requests are checked against it."
                  primaryAction={<Button appearance="primary" isDisabled={working} onClick={() => run('room', 'settings.setupReadingRoom', { create: true }, load)}>{busy === 'room' ? 'Creating…' : 'Create reading room'}</Button>}
                />
                <Field label="Use an existing space" id="rd-space">
                  <Inline space="space.100">
                    <Textfield id="rd-space" placeholder="Space key" value={spaceKey} onChange={(e) => setSpaceKey(e.target.value)} />
                    <Button isDisabled={!spaceKey.trim() || working} onClick={() => run('room', 'settings.setupReadingRoom', { spaceKey: spaceKey.trim(), create: false }, load)}>Use space</Button>
                  </Inline>
                </Field>
              </Stack>
            ) : <EmptyState header="Confluence is not on this site" description="Published records are kept in One Search instead." />}
          </Box>
        </TabPanel>

        <TabPanel>
          <Box xcss={pane}>
            <DynamicTable
              head={{ cells: [{ key: 'jql', content: 'JQL', width: 45 }, { key: 'finds', content: 'Finds', width: 55 }] }}
              rows={JQL.map(([jql, finds]) => ({ key: jql, cells: [{ key: 'jql', content: <Code>{jql}</Code> }, { key: 'finds', content: finds }] }))}
            />
          </Box>
        </TabPanel>

        <TabPanel>
          <Box xcss={pane}>
            <Card title="Example requests" aside={<Lozenge appearance={loadMore ? 'default' : 'success'}>{`${data.sampleLoaded} of ${data.sampleTotal} loaded`}</Lozenge>}>
              <Stack space="space.200">
                <Text color="color.text.subtle">Public-records requests from the City of Chicago, for trying One Search.</Text>
                <Inline space="space.100" shouldWrap>
                  {s.enabled && loadMore ? (
                    <Button isDisabled={working || setupRunning} onClick={() => runChunked('sample', 'settings.loadSample', (r) => `${r.total} of ${data.sampleTotal}`)}>
                      {busy?.startsWith('sample') ? `Loading… ${label('sample') || ''}`.trim() : `Load ${data.sampleTotal - data.sampleLoaded} example requests`}
                    </Button>
                  ) : null}
                  <Button isDisabled={working || setupRunning} onClick={() => runChunked('seed', 'settings.seedReadingRoom', (r) => `${r.total - r.remaining} of ${r.total}`)}>{busy?.startsWith('seed') ? `Adding… ${label('seed') || ''}`.trim() : 'Add published datasets'}</Button>
                  {s.enabled ? <Button isDisabled={working} onClick={() => run('letter', 'settings.sendSampleLetter', {})}>{busy === 'letter' ? 'Sending…' : 'Send a test request'}</Button> : null}
                </Inline>
                <Pressable xcss={linkStyle} onClick={() => setAbout(true)}><Text as="span" size="small" color="color.link" align="start">About the example data</Text></Pressable>
              </Stack>
            </Card>
          </Box>
        </TabPanel>
      </Tabs>
      <ModalTransition>
        {tour.open ? <Tour steps={TOUR} onClose={tour.close} /> : null}
        {about ? <AboutData onClose={() => setAbout(false)} /> : null}
      </ModalTransition>
    </Stack>
  );
}

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
