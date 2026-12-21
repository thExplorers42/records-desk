import React, { useEffect, useState } from 'react';
import ForgeReconciler, {
  Box, Stack, Inline, Text, Heading, Lozenge, Button, Link, DynamicTable, Tabs, Tab, TabList, TabPanel, Spinner,
  SectionMessage, EmptyState, xcss,
} from '@forge/react';
import { invoke, rovo } from '@forge/bridge';

const statStyle = xcss({
  padding: 'space.150',
  borderRadius: 'border.radius.200',
  borderWidth: 'border.width',
  borderStyle: 'solid',
  borderColor: 'color.border',
  minWidth: '140px',
});
const pad = xcss({ paddingBlock: 'space.200' });

function Stat({ n, label, tone }) {
  return (
    <Box xcss={statStyle}>
      <Stack space="space.050">
        <Heading size="large" as="div">{String(n)}</Heading>
        <Text size="small" color={tone || 'color.text.subtle'}>{label}</Text>
      </Stack>
    </Box>
  );
}

const keyCell = (key) => <Link href={`/browse/${key}`}>{key}</Link>;

// The page header carries the year; a date in this year is shown without it ("Thu 17 Dec"), so columns stay narrow.
let thisYear = '';
const day = (label) => (label && thisYear && label.endsWith(` ${thisYear}`) ? label.slice(0, -5) : label);

function requestRows(rows) {
  return rows.map((r) => ({
    key: r.key,
    cells: [
      { key: 'key', content: keyCell(r.key) },
      { key: 'summary', content: <Text maxLines={2}>{r.summary}</Text> },
      { key: 'due', content: <Text>{day(r.dueLabel)}</Text> },
      { key: 'left', content: <Lozenge appearance={r.tone}>{r.daysLabel}</Lozenge> },
      { key: 'items', content: <Text size="small" color="color.text.subtle">{r.items}</Text> },
      { key: 'stage', content: <Text size="small">{r.stageLabel}</Text> },
    ],
  }));
}

const REQUEST_HEAD = {
  cells: [
    { key: 'key', content: 'Request', width: 9 },
    { key: 'summary', content: 'Summary', width: 26 },
    { key: 'due', content: 'Due', width: 10 },
    { key: 'left', content: 'Time left', width: 16 },
    { key: 'items', content: 'Items', width: 24 },
    { key: 'stage', content: 'Next', width: 15 },
  ],
};

function Requests({ rows, empty }) {
  if (!rows.length) return <Box xcss={pad}><Text color="color.text.subtle">{empty}</Text></Box>;
  return <DynamicTable head={REQUEST_HEAD} rows={requestRows(rows)} rowsPerPage={20} />;
}

function Searches({ rows }) {
  if (!rows.length) return <Box xcss={pad}><Text color="color.text.subtle">No open requests share a search. When two requests ask for the same records, the search appears here.</Text></Box>;
  return (
    <Stack space="space.150">
      {rows.some((s) => !s.key) ? (
        <Text size="small" color="color.text.subtle">To start a search, open one of its requests, select the item and choose Create search task. Every request waiting on it is linked to the task.</Text>
      ) : null}
      <DynamicTable
        head={{ cells: [{ key: 'key', content: 'Search', width: 14 }, { key: 'summary', content: 'Records', width: 41 }, { key: 'due', content: 'Due', width: 15 }, { key: 'waiting', content: 'Waiting requests', width: 30 }] }}
        rows={rows.map((s) => ({
          key: s.key || `waiting-${s.waiting.join('-')}`,
          cells: [
            { key: 'key', content: s.key ? <Stack space="space.0">{keyCell(s.key)}{s.status ? <Text size="small" color="color.text.subtle">{s.status}</Text> : null}</Stack> : <Lozenge>Not started</Lozenge> },
            { key: 'summary', content: <Text maxLines={2}>{s.summary}</Text> },
            { key: 'due', content: <Text>{day(s.dueLabel)}</Text> },
            { key: 'waiting', content: <Inline space="space.075" shouldWrap>{s.waiting.map((k) => <Box key={k}>{keyCell(k)}</Box>)}</Inline> },
          ],
        }))}
      />
    </Stack>
  );
}

function Lookalikes({ rows }) {
  if (!rows.length) return <Box xcss={pad}><Text color="color.text.subtle">No new requests this week ask for records another open request is already waiting for.</Text></Box>;
  return (
    <DynamicTable
      head={{ cells: [{ key: 'key', content: 'Request', width: 10 }, { key: 'summary', content: 'Summary', width: 45 }, { key: 'links', content: 'Same records as', width: 25 }, { key: 'due', content: 'Due', width: 20 }] }}
      rows={rows.map((r) => ({
        key: r.key,
        cells: [
          { key: 'key', content: keyCell(r.key) },
          { key: 'summary', content: <Text maxLines={2}>{r.summary}</Text> },
          { key: 'links', content: <Inline space="space.075" shouldWrap>{r.links.map((k) => <Box key={k}>{keyCell(k)}</Box>)}</Inline> },
          { key: 'due', content: r.stage === 'answered' ? <Lozenge appearance={r.tone}>{r.daysLabel}</Lozenge> : <Text>{day(r.dueLabel)}</Text> },
        ],
      }))}
    />
  );
}

function App() {
  const [data, setData] = useState(null);
  const load = async () => setData(await invoke('today.load'));
  useEffect(() => { load(); }, []);
  if (!data) return <Spinner label="Loading" />;
  if (data.error) return <SectionMessage appearance="error"><Text>{data.error}</Text></SectionMessage>;
  if (!data.enabled) {
    return <EmptyState header="Records Desk is off for this project" description="An admin can turn it on in Space settings → Records Desk." />;
  }
  const c = data.counts;
  thisYear = String(data.today || '').slice(-4);
  const askRovo = async () => {
    try {
      await rovo.open({ type: 'forge', agentKey: 'records-desk-agent', agentName: 'Records Desk', prompt: "What's due this week, and what must go out today?" });
    } catch (e) {
      // Rovo is not available on this site
    }
  };
  return (
    <Stack space="space.300">
      {/* Short tab labels and a wrapping header keep the page whole beside the Rovo panel (about 600 px wide). */}
      <Inline spread="space-between" alignBlock="center" shouldWrap space="space.100">
        <Stack space="space.050">
          <Heading size="medium">Today</Heading>
          <Text color="color.text.subtle">{`${data.today} · ${data.office} · ${data.law}`}</Text>
        </Stack>
        <Inline space="space.100">
          <Button onClick={askRovo}>Ask Records Desk in Rovo</Button>
          <Button appearance="subtle" onClick={load}>Refresh</Button>
        </Inline>
      </Inline>
      <Inline space="space.150" shouldWrap>
        <Stat n={c.dueSoon} label="due within 5 business days" tone={c.dueSoon ? 'color.text.warning' : undefined} />
        <Stat n={c.overdue} label="overdue" tone={c.overdue ? 'color.text.danger' : undefined} />
        <Stat n={c.actToday} label={data.extendable ? 'to answer or extend today' : 'to answer today'} tone={c.actToday ? 'color.text.warning' : undefined} />
        <Stat n={c.answers} label={c.answers === 1 ? 'answer ready to send' : 'answers ready to send'} />
        <Stat n={c.searches} label="shared searches" />
        <Stat n={c.waiting} label="waiting for requesters" />
      </Inline>
      <Tabs id="rd-today">
        <TabList>
          <Tab>{`Due soon (${data.dueSoon.length})`}</Tab>
          <Tab>{`To send (${data.ready.length})`}</Tab>
          <Tab>{`Waiting (${data.waiting.length})`}</Tab>
          <Tab>{`Shared (${data.searches.length})`}</Tab>
          <Tab>{`Asked again (${data.lookalikes.length})`}</Tab>
          <Tab>{`Answered (${(data.answered || []).length})`}</Tab>
        </TabList>
        <TabPanel><Box xcss={pad}><Requests rows={data.dueSoon} empty="Nothing is due in the next 5 business days." /></Box></TabPanel>
        <TabPanel><Box xcss={pad}><Requests rows={data.ready} empty="No replies are waiting to be sent." /></Box></TabPanel>
        <TabPanel><Box xcss={pad}><Requests rows={data.waiting} empty="No requests are waiting for a requester's answer." /></Box></TabPanel>
        <TabPanel><Box xcss={pad}><Searches rows={data.searches} /></Box></TabPanel>
        <TabPanel><Box xcss={pad}><Lookalikes rows={data.lookalikes} /></Box></TabPanel>
        <TabPanel>
          <Box xcss={pad}>
            <Stack space="space.100">
              {(data.answered || []).length ? <Text size="small" color="color.text.subtle">Every item on these requests has its answer. Resolve them in Jira when you are ready.</Text> : null}
              <Requests rows={data.answered || []} empty="No answered requests are waiting to be resolved." />
            </Stack>
          </Box>
        </TabPanel>
      </Tabs>
    </Stack>
  );
}

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
