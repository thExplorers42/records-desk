import React, { useEffect, useState } from 'react';
import ForgeReconciler, {
  Box, Stack, Inline, Text, Heading, Button, Link, Select, Textfield, Toggle, Label, DatePicker, SectionMessage, Spinner,
  Lozenge, Code, xcss,
} from '@forge/react';
import { invoke, showFlag } from '@forge/bridge';

const section = xcss({
  padding: 'space.200',
  borderRadius: 'border.radius.200',
  borderWidth: 'border.width',
  borderStyle: 'solid',
  borderColor: 'color.border',
});
const highlight = xcss({
  padding: 'space.200',
  borderRadius: 'border.radius.200',
  borderWidth: 'border.width',
  borderStyle: 'solid',
  borderColor: 'color.border.discovery',
  backgroundColor: 'color.background.discovery',
});

function flag(title, type = 'success') {
  try { showFlag({ id: `rd-${Date.now()}`, title, type, isAutoDismiss: true }); } catch (e) { /* optional */ }
}

const TIMEZONES = ['America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles', 'America/Anchorage', 'Pacific/Honolulu', 'Europe/London', 'Europe/Dublin', 'Asia/Kolkata', 'Australia/Sydney', 'UTC'].map((z) => ({ label: z, value: z }));

const DISCLAIMER = "This site provides applications using data that has been modified for use from its original source, www.cityofchicago.org, the official website of the City of Chicago. The City of Chicago makes no claims as to the content, accuracy, timeliness, or completeness of any of the data provided at this site. The data provided at this site is subject to change at any time. It is understood that the data provided at this site is being used at one's own risk.";
const ATTRIBUTION = `Request texts and dataset descriptions: City of Chicago FOIA Request Logs and Chicago Data Portal (data.cityofchicago.org). Requester names were removed; the requesters are fictional example.com addresses. Records Desk is not affiliated with or endorsed by the City of Chicago. ${DISCLAIMER}`;

function Section({ title, children, description }) {
  return (
    <Box xcss={section}>
      <Stack space="space.150">
        <Stack space="space.050">
          <Heading size="small">{title}</Heading>
          {description ? <Text color="color.text.subtle">{description}</Text> : null}
        </Stack>
        {children}
      </Stack>
    </Box>
  );
}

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

function StepRow({ n, text, state, detail }) {
  const lozenge = { done: <Lozenge appearance="success">Done</Lozenge>, working: <Lozenge appearance="inprogress">{detail || 'Working'}</Lozenge>, failed: <Lozenge appearance="removed">Stopped</Lozenge> }[state] || null;
  return (
    <Inline space="space.100" alignBlock="start" spread="space-between">
      <Text>{`${n}. ${text}`}</Text>
      {lozenge}
    </Inline>
  );
}

function GetStarted({ data, progress, onSetup, onLetter, busy }) {
  const s = data.settings;
  const key = data.project.key;
  const status = (step, doneNow) => {
    if (progress?.step === 'error' && progress.failed === step) return 'failed';
    if (progress && progress.step === step) return 'working';
    if (doneNow || (progress && STEP_ORDER.indexOf(progress.step) > STEP_ORDER.indexOf(step)) || progress?.step === 'done') return 'done';
    return null;
  };
  const seeded = data.sources.count > 0;
  const loaded = data.sampleLoaded >= data.sampleTotal;
  const steps = [
    { id: 'enable', text: `Turn Records Desk on for ${key}.`, done: s.enabled },
    { id: 'room', text: data.confluence ? `Create the reading room: a Confluence space, ${s.readingRoom?.spaceKey || `${key}ROOM`}, for everything the office has published.` : 'Keep published records in Records Desk (Confluence is not on this site).', done: Boolean(s.readingRoom) || !data.confluence },
    { id: 'seed', text: `Add ${data.datasetTotal} datasets the City of Chicago publishes, so requests have something to match.`, done: seeded },
    { id: 'load', text: `Load ${data.sampleTotal} requests from the City's FOIA logs. Records Desk prepares each one as it arrives.`, done: loaded },
  ];
  const running = progress && !['done', 'error'].includes(progress.step);
  return (
    <Box xcss={highlight}>
      <Stack space="space.200">
        <Stack space="space.050">
          <Heading size="small">Try Records Desk on real requests</Heading>
          <Text>{`One click sets up ${key} with sample data. It takes about a minute.`}</Text>
        </Stack>
        <Stack space="space.100">
          {steps.map((st, i) => (
            <StepRow key={st.id} n={i + 1} text={st.text} state={status(st.id, st.done)} detail={progress?.step === st.id ? progress.detail : null} />
          ))}
        </Stack>
        {progress?.step === 'error' ? (
          <SectionMessage appearance="error" title="Setup stopped">
            <Text>{progress.error}</Text>
            <Text>Click Set up with sample data again: it continues where it stopped.</Text>
          </SectionMessage>
        ) : null}
        {progress?.step === 'done' ? (
          <SectionMessage appearance="success" title="Ready">
            <Text>{`Records Desk is preparing the ${data.sampleTotal} requests now; each is ready within a minute. Open Queues → Records Desk to see what is due, or open any request: the Records Desk panel is in its Details.`}</Text>
            <Text>Next, send the six-item letter and watch a new request arrive and get prepared.</Text>
          </SectionMessage>
        ) : null}
        <Inline space="space.100" alignBlock="center" shouldWrap>
          {progress?.step === 'done' ? (
            <Button appearance="primary" isDisabled={Boolean(busy)} onClick={onLetter}>{busy === 'letter' ? 'Sending…' : 'Send the six-item letter now'}</Button>
          ) : (
            <Button appearance="primary" isDisabled={running || Boolean(busy)} onClick={onSetup}>{running ? 'Setting up…' : 'Set up with sample data'}</Button>
          )}
          {!progress ? <Text size="small" color="color.text.subtle">Or set it up yourself in the sections below.</Text> : null}
        </Inline>
        <Text size="small" color="color.text.subtlest">{ATTRIBUTION}</Text>
      </Stack>
    </Box>
  );
}

function App() {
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
  useEffect(() => { load(); }, []);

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

  return (
    <Stack space="space.300">
      <Stack space="space.100">
        <Heading size="medium">Records Desk</Heading>
        <Text color="color.text.subtle">Prepares every public-records request when it arrives: the legal due date, each item asked for, what is already published, and which other requests need the same records. You review and send.</Text>
      </Stack>

      {!setUp || progress ? (
        <GetStarted
          data={data}
          progress={progress}
          busy={busy}
          onSetup={setup}
          onLetter={() => run('letter', 'settings.sendSampleLetter', {})}
        />
      ) : null}

      <Section title={`Records Desk on ${data.project.key}`}>
        <Inline space="space.100" alignBlock="center">
          <Toggle id="rd-enabled" isChecked={s.enabled} isDisabled={busy === 'enable'} onChange={() => run('enable', 'settings.enable', { enabled: !s.enabled }, load)} />
          <Label labelFor="rd-enabled">{s.enabled ? 'On: new requests are prepared as they arrive' : 'Off'}</Label>
        </Inline>
        {data.otherProjects.length ? <Text size="small" color="color.text.subtle">{`Also on in ${data.otherProjects.join(', ')}. Look-alike requests are found across all of them.`}</Text> : null}
      </Section>

      <Section title="Law" description="The deadline rules come from the statute, with a citation for every step. Records Desk applies the rule you choose; it does not give legal advice.">
        <Stack space="space.050">
          <Label labelFor="rd-law">Jurisdiction</Label>
          <Select inputId="rd-law" options={lawOptions} value={lawOptions.find((o) => o.value === s.jurisdiction)} onChange={(o) => save({ jurisdiction: o.value }, 'Law updated. Prepare open requests again to apply it.')} />
        </Stack>
        <Stack space="space.050">
          <Text>{law.rule}</Text>
          <Text>{law.clarification}</Text>
          <Text>{law.extension}</Text>
          <Text>{law.referral}</Text>
          {law.tracks?.length ? <Text>{`Other tracks: ${law.tracks.join(', ')}.`}</Text> : null}
          {law.sourceUrl ? <Link href={law.sourceUrl} openNewTab>Read the statute</Link> : null}
        </Stack>
        {law.verify ? (
          <SectionMessage appearance="information" title="Check this rule applies to your office">
            <Text>{law.verifyNote || 'Have counsel confirm the rule before relying on it.'}</Text>
          </SectionMessage>
        ) : null}
      </Section>

      <Section title="Office" description="Used in replies and to count business days.">
        <Stack space="space.050">
          <Label labelFor="rd-office">Office name (signs replies)</Label>
          <Inline space="space.100">
            <Textfield id="rd-office" value={office} onChange={(e) => setOffice(e.target.value)} />
            <Button isDisabled={!office.trim() || office === s.office || busy === 'save'} onClick={() => save({ office: office.trim() }, 'Saved')}>Save</Button>
          </Inline>
        </Stack>
        <Stack space="space.050">
          <Label labelFor="rd-tz">Time zone (decides the received date)</Label>
          <Select inputId="rd-tz" options={TIMEZONES} value={TIMEZONES.find((o) => o.value === s.timezone) || { label: s.timezone, value: s.timezone }} onChange={(o) => save({ timezone: o.value }, 'Saved')} />
        </Stack>
        <Stack space="space.050">
          <Label labelFor="rd-closure">Office closures (not counted as business days)</Label>
          <Inline space="space.100" alignBlock="center">
            <DatePicker id="rd-closure" value={closure} placeholder="Choose a date" onChange={(v) => setClosure(v)} />
            <Button isDisabled={!closure} onClick={() => { save({ closures: [...(s.closures || []), { date: closure, name: 'Office closed' }] }, 'Closure added'); setClosure(''); }}>Add</Button>
          </Inline>
          {(s.closures || []).length ? (
            <Inline space="space.100" shouldWrap>
              {s.closures.map((c) => (
                <Inline key={c.date} space="space.050" alignBlock="center">
                  <Lozenge>{c.date}</Lozenge>
                  <Button appearance="subtle" spacing="compact" onClick={() => save({ closures: s.closures.filter((x) => x.date !== c.date) }, 'Closure removed')}>Remove</Button>
                </Inline>
              ))}
            </Inline>
          ) : <Text size="small" color="color.text.subtle">Public holidays are already counted. Add days the office itself was closed.</Text>}
        </Stack>
      </Section>

      <Section title="Reading room" description="A Confluence space of everything the office has published. New requests are checked against it, and released records can be published to it. Link it as the knowledge base of this service project so the portal suggests these pages before people file.">
        {s.readingRoom ? (
          <Stack space="space.100">
            <Inline space="space.100" alignBlock="center">
              {s.readingRoom.url ? <Link href={s.readingRoom.url} openNewTab>{s.readingRoom.name}</Link> : <Text>{s.readingRoom.name}</Text>}
              <Text color="color.text.subtle">{`${data.sources.count} published record${data.sources.count === 1 ? '' : 's'}`}</Text>
            </Inline>
            <Inline space="space.100" shouldWrap>
              <Button isDisabled={Boolean(busy) || Boolean(progress && progress.step !== 'done' && progress.step !== 'error')} onClick={() => run('refresh', 'settings.refreshReadingRoom', {}, load)}>{busy === 'refresh' ? 'Checking…' : 'Check for new pages'}</Button>
              <Button isDisabled={Boolean(busy)} onClick={() => runChunked('seed', 'settings.seedReadingRoom', (r) => `${r.total - r.remaining} of ${r.total}`)}>{busy?.startsWith('seed') ? `Adding… ${label('seed') || ''}`.trim() : 'Add the sample published datasets'}</Button>
            </Inline>
          </Stack>
        ) : data.confluence ? (
          <Stack space="space.100">
            <Inline space="space.100" shouldWrap alignBlock="center">
              <Button isDisabled={Boolean(busy)} onClick={() => run('room', 'settings.setupReadingRoom', { create: true }, load)}>{busy === 'room' ? 'Creating…' : `Create a reading room space (${data.project.key}ROOM)`}</Button>
              <Text color="color.text.subtle">or use an existing space:</Text>
              <Textfield id="rd-space" placeholder="Space key" value={spaceKey} onChange={(e) => setSpaceKey(e.target.value)} />
              <Button isDisabled={!spaceKey.trim() || Boolean(busy)} onClick={() => run('room', 'settings.setupReadingRoom', { spaceKey: spaceKey.trim(), create: false }, load)}>Use space</Button>
            </Inline>
          </Stack>
        ) : (
          <Stack space="space.100">
            <Text>Confluence is not available on this site, so published records are kept in Records Desk's own storage.</Text>
            <Button isDisabled={Boolean(busy)} onClick={() => runChunked('seed', 'settings.seedReadingRoom', (r) => `${r.total - r.remaining} of ${r.total}`)}>Add the sample published datasets</Button>
          </Stack>
        )}
      </Section>

      <Section title="Model help" description="The Forge LLM reads long letters into separate items, restates each so it stands alone, checks published matches, and reads a requester's answer into the items it clarifies. Every quote is checked against the letter; anything that does not match is dropped. Records Desk works without it.">
        <Inline space="space.100" alignBlock="center">
          <Toggle id="rd-ai" isChecked={s.ai !== false} onChange={() => save({ ai: !(s.ai !== false) }, 'Saved')} />
          <Label labelFor="rd-ai">{s.ai !== false ? 'On' : 'Off: rules only'}</Label>
        </Inline>
      </Section>

      {setUp && !progress ? (
        <Section title="Sample requests" description="Real requests from the City of Chicago's public FOIA logs (Finance and Transportation, 2016–2026).">
          <Inline space="space.100" shouldWrap>
            {data.sampleLoaded < data.sampleTotal ? (
              <Button isDisabled={Boolean(busy)} onClick={() => runChunked('sample', 'settings.loadSample', (r) => `${r.total} of ${data.sampleTotal}`)}>
                {busy?.startsWith('sample') ? `Loading… ${label('sample') || ''}`.trim() : data.sampleLoaded ? `Load the remaining ${data.sampleTotal - data.sampleLoaded} sample requests` : `Load ${data.sampleTotal} sample requests`}
              </Button>
            ) : null}
            <Button isDisabled={Boolean(busy)} onClick={() => run('letter', 'settings.sendSampleLetter', {})}>{busy === 'letter' ? 'Sending…' : 'Send the six-item letter now'}</Button>
            <Button appearance="subtle" isDisabled={Boolean(busy)} onClick={() => run('prepare', 'settings.prepareOpen', {})}>Prepare all open requests again</Button>
          </Inline>
          {data.sampleLoaded ? <Text size="small" color="color.text.subtle">{`${data.sampleLoaded} of ${data.sampleTotal} sample requests loaded.`}</Text> : null}
          <Text size="small" color="color.text.subtlest">{ATTRIBUTION}</Text>
        </Section>
      ) : null}

      <Section title="Queues and filters" description="Records Desk indexes its work for JQL, so you can build JSM queues and filters on it.">
        <Stack space="space.050">
          <Inline space="space.100"><Code>recordsStage = ready</Code><Text size="small" color="color.text.subtle">a reply is ready to review and send</Text></Inline>
          <Inline space="space.100"><Code>recordsStage = waiting</Code><Text size="small" color="color.text.subtle">waiting for a requester's answer</Text></Inline>
          <Inline space="space.100"><Code>recordsOutcome = shared</Code><Text size="small" color="color.text.subtle">shares a search with another request</Text></Inline>
          <Inline space="space.100"><Code>recordsOutcome = published</Code><Text size="small" color="color.text.subtle">has items already published</Text></Inline>
          <Inline space="space.100"><Code>{'recordsDue <= 5d'}</Code><Text size="small" color="color.text.subtle">legal due date within 5 days</Text></Inline>
        </Stack>
      </Section>
    </Stack>
  );
}

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
