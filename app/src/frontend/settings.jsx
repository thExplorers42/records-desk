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

function flag(title, type = 'success') {
  try { showFlag({ id: `rd-${Date.now()}`, title, type, isAutoDismiss: true }); } catch (e) { /* optional */ }
}

const TIMEZONES = ['America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles', 'America/Anchorage', 'Pacific/Honolulu', 'Europe/London', 'Europe/Dublin', 'Asia/Kolkata', 'Australia/Sydney', 'UTC'].map((z) => ({ label: z, value: z }));

const DISCLAIMER = "This site provides applications using data that has been modified for use from its original source, www.cityofchicago.org, the official website of the City of Chicago. The City of Chicago makes no claims as to the content, accuracy, timeliness, or completeness of any of the data provided at this site. The data provided at this site is subject to change at any time. It is understood that the data provided at this site is being used at one's own risk.";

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

function App() {
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState(null);
  const [office, setOffice] = useState('');
  const [closure, setClosure] = useState('');
  const [spaceKey, setSpaceKey] = useState('');

  const load = async () => {
    const r = await invoke('settings.load');
    setData(r);
    if (r?.settings) setOffice(r.settings.office || '');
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

  if (!data) return <Spinner label="Loading" />;
  if (data.error) return <SectionMessage appearance="error"><Text>{data.error}</Text></SectionMessage>;
  const s = data.settings;
  const law = data.jurisdictions.find((j) => j.id === s.jurisdiction) || data.jurisdictions[0];
  const lawOptions = data.jurisdictions.map((j) => ({ label: j.label, value: j.id }));
  const save = (patch, msg) => run('save', 'settings.save', patch, null).then((r) => { if (r && msg) flag(msg); });

  return (
    <Stack space="space.300">
      <Stack space="space.100">
        <Heading size="medium">Records Desk</Heading>
        <Text color="color.text.subtle">Prepares every public-records request when it arrives: the legal due date, each item asked for, what is already published, and which other requests need the same records. You review and send.</Text>
      </Stack>

      <Section title={`Records Desk on ${data.project.key}`}>
        <Inline space="space.100" alignBlock="center">
          <Toggle id="rd-enabled" isChecked={s.enabled} isDisabled={busy === 'enable'} onChange={() => run('enable', 'settings.enable', { enabled: !s.enabled }, load)} />
          <Label labelFor="rd-enabled">{s.enabled ? 'On: new requests are prepared on arrival' : 'Off'}</Label>
        </Inline>
        {data.otherProjects.length ? <Text size="small" color="color.text.subtle">{`Also on in ${data.otherProjects.join(', ')}. Matching looks across all of them.`}</Text> : null}
      </Section>

      <Section title="Law" description="The deadline rules come from the statute, with a citation for every step. Records Desk applies the rule you choose; it does not give legal advice.">
        <Stack space="space.050">
          <Label labelFor="rd-law">Jurisdiction</Label>
          <Select inputId="rd-law" options={lawOptions} value={lawOptions.find((o) => o.value === s.jurisdiction)} onChange={(o) => save({ jurisdiction: o.value }, 'Law updated. Prepare open requests to apply it.')} />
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
            <DatePicker id="rd-closure" value={closure} onChange={(v) => setClosure(v)} />
            <Button isDisabled={!closure} onClick={() => { save({ closures: [...(s.closures || []), { date: closure, name: 'Office closed' }] }, 'Closure added'); setClosure(''); }}>Add</Button>
          </Inline>
          <Inline space="space.100" shouldWrap>
            {(s.closures || []).map((c) => (
              <Inline key={c.date} space="space.050" alignBlock="center">
                <Lozenge>{c.date}</Lozenge>
                <Button appearance="subtle" spacing="compact" onClick={() => save({ closures: s.closures.filter((x) => x.date !== c.date) }, 'Closure removed')}>Remove</Button>
              </Inline>
            ))}
          </Inline>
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
              <Button isDisabled={Boolean(busy)} onClick={() => run('refresh', 'settings.refreshReadingRoom', {}, load)}>Check for new pages</Button>
              <Button isDisabled={Boolean(busy)} onClick={() => run('seed', 'settings.seedReadingRoom', {}, load)}>{busy === 'seed' ? 'Adding…' : 'Add sample published datasets'}</Button>
            </Inline>
          </Stack>
        ) : data.confluence ? (
          <Stack space="space.100">
            <Inline space="space.100" shouldWrap alignBlock="center">
              <Button appearance="primary" isDisabled={Boolean(busy)} onClick={() => run('room', 'settings.setupReadingRoom', { create: true }, load)}>{busy === 'room' ? 'Creating…' : `Create a reading room space (${data.project.key}ROOM)`}</Button>
              <Text color="color.text.subtle">or use an existing space:</Text>
              <Textfield id="rd-space" placeholder="Space key" value={spaceKey} onChange={(e) => setSpaceKey(e.target.value)} />
              <Button isDisabled={!spaceKey.trim() || Boolean(busy)} onClick={() => run('room', 'settings.setupReadingRoom', { spaceKey: spaceKey.trim(), create: false }, load)}>Use space</Button>
            </Inline>
          </Stack>
        ) : (
          <Stack space="space.100">
            <Text>Confluence is not available on this site, so published records are kept in Records Desk's own storage.</Text>
            <Button isDisabled={Boolean(busy)} onClick={() => run('seed', 'settings.seedReadingRoom', {}, load)}>Add sample published datasets</Button>
          </Stack>
        )}
      </Section>

      <Section title="Model help" description="The Forge LLM reads long letters into separate items, restates each so it stands alone, and drafts clarification questions. Every quote is checked against the letter; anything that does not match is dropped. Records Desk works without it.">
        <Inline space="space.100" alignBlock="center">
          <Toggle id="rd-ai" isChecked={s.ai !== false} onChange={() => save({ ai: !(s.ai !== false) }, 'Saved')} />
          <Label labelFor="rd-ai">{s.ai !== false ? 'On' : 'Off: rules only'}</Label>
        </Inline>
      </Section>

      <Section title="Try it with real requests" description="Real requests from the City of Chicago's public FOIA logs (Finance and Transportation, 2016–2026), with fictional requesters at example.com. Add the sample published datasets first so matches have something to find.">
        <Inline space="space.100" shouldWrap>
          <Button appearance="primary" isDisabled={!s.enabled || Boolean(busy)} onClick={() => run('sample', 'settings.loadSample', {}, load)}>{busy === 'sample' ? 'Loading…' : data.sampleLoaded ? 'Load the remaining sample requests' : 'Load 13 sample requests'}</Button>
          <Button isDisabled={!s.enabled || Boolean(busy)} onClick={() => run('letter', 'settings.sendSampleLetter', {})}>{busy === 'letter' ? 'Sending…' : 'Send the six-item letter now'}</Button>
          <Button appearance="subtle" isDisabled={!s.enabled || Boolean(busy)} onClick={() => run('prepare', 'settings.prepareOpen', {})}>Prepare all open requests again</Button>
        </Inline>
        {data.sampleLoaded ? <Text size="small" color="color.text.subtle">{`${data.sampleLoaded} sample requests loaded.`}</Text> : null}
        <Text size="small" color="color.text.subtlest">{`Request texts and dataset descriptions: City of Chicago FOIA Request Logs and Chicago Data Portal (data.cityofchicago.org). Requester names were removed. Records Desk is not affiliated with or endorsed by the City of Chicago. ${DISCLAIMER}`}</Text>
      </Section>

      <Section title="Queues and filters" description="Records Desk indexes its work for JQL, so you can build JSM queues and filters on it.">
        <Stack space="space.050">
          <Inline space="space.100"><Code>recordsStage = ready</Code><Text size="small" color="color.text.subtle">a reply is ready to review and send</Text></Inline>
          <Inline space="space.100"><Code>recordsStage = waiting</Code><Text size="small" color="color.text.subtle">waiting for a requester's answer</Text></Inline>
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
