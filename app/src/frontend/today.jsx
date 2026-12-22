import React, { useEffect, useRef, useState } from 'react';
import ForgeReconciler, {
  Box, Button, ButtonGroup, DynamicTable, EmptyState, Frame, Heading, Inline, Link, Lozenge,
  ModalTransition, Stack, StackBarChart, Tab, TabList, TabPanel, Tabs, Text, xcss,
} from '@forge/react';
import { events, invoke, router, rovo } from '@forge/bridge';
import { Card, MixBar, Problem, Tour, Waiting, flag, mixText, useTour } from './kit.jsx';

const pad = xcss({ paddingBlock: 'space.200', width: '100%' });
const side = xcss({ width: '38%', minWidth: '290px', flexGrow: 1 });
const wide = xcss({ width: '56%', minWidth: '330px', flexGrow: 2 });

// Blue is a person's action, grey is the app or the requester at work (submission/THEME.md).
const WORK_COLORS = [
  { key: 'Reply to send', value: '#1868DB' },
  { key: 'In progress', value: '#8C8F97' },
];

const keyCell = (key) => <Link href={`/browse/${key}`}>{key}</Link>;

// The page header carries the year; a date in this year is shown without it ("Thu 17 Dec"), so columns stay narrow.
let thisYear = '';
const day = (label) => (label && thisYear && label.endsWith(` ${thisYear}`) ? label.slice(0, -5) : label);

const REQUEST_HEAD = {
  cells: [
    { key: 'key', content: 'Request', width: 13 },
    { key: 'summary', content: 'Records asked for', width: 41 },
    { key: 'due', content: 'Due', width: 22 },
    { key: 'stage', content: 'Status', width: 24 },
  ],
};

function Requests({ rows, title, description }) {
  if (!rows.length) return <EmptyState header={title} description={description} width="narrow" />;
  return (
    <DynamicTable
      head={REQUEST_HEAD}
      rowsPerPage={20}
      rows={rows.map((r) => ({
        key: r.key,
        cells: [
          { key: 'key', content: keyCell(r.key) },
          { key: 'summary', content: <Stack space="space.025"><Text>{r.summary}</Text><Box><Text size="small" color="color.text.subtle">{mixText(r.mix)}</Text></Box></Stack> },
          { key: 'due', content: <Stack space="space.025"><Text>{day(r.dueLabel)}</Text><Box><Lozenge appearance={r.tone}>{r.daysLabel}</Lozenge></Box></Stack> },
          { key: 'stage', content: <Text>{r.stageLabel}</Text> },
        ],
      }))}
    />
  );
}

// ---- Shared searches: which requests wait on the same records, drawn as a map (src/frame/flow.js) ------------------

function SearchTable({ rows }) {
  return (
    <DynamicTable
      head={{ cells: [{ key: 'summary', content: 'Records', width: 40 }, { key: 'waiting', content: 'Requests', width: 25 }, { key: 'due', content: 'Due', width: 15 }, { key: 'key', content: 'Search task', width: 20 }] }}
      rows={rows.map((s) => ({
        key: s.key || `waiting-${s.waiting.join('-')}`,
        cells: [
          { key: 'summary', content: <Text>{s.summary}</Text> },
          { key: 'waiting', content: <Inline space="space.075" shouldWrap>{s.waiting.map((k) => <Box key={k}>{keyCell(k)}</Box>)}</Inline> },
          { key: 'due', content: <Text>{day(s.dueLabel)}</Text> },
          { key: 'key', content: s.key ? <Inline space="space.075" alignBlock="center">{keyCell(s.key)}{s.status ? <Lozenge>{s.status}</Lozenge> : null}</Inline> : <Lozenge>Not started</Lozenge> },
        ],
      }))}
    />
  );
}

function Searches({ rows }) {
  const [drawn, setDrawn] = useState(null); // null: waiting for the map; true: it has the data; false: show the table
  const latest = useRef(rows);
  latest.current = rows;
  useEffect(() => {
    if (!rows.length) return undefined;
    const send = () => events.emit('records-desk.flow.data', { groups: latest.current }).catch(() => {});
    const subs = [
      events.on('records-desk.flow.ready', send),
      events.on('records-desk.flow.drawn', () => setDrawn(true)),
    ];
    send();
    const timer = setTimeout(() => setDrawn((d) => (d === null ? false : d)), 12000);
    return () => {
      clearTimeout(timer);
      subs.forEach((s) => s.then((x) => x.unsubscribe()).catch(() => {}));
    };
  }, [rows]);
  if (!rows.length) return <EmptyState header="No shared searches" description="When two open requests ask for the same records, one search answers both. It appears here." width="narrow" />;
  if (drawn === false) return <SearchTable rows={rows} />;
  return <Stack space="space.100">{drawn === null ? <Waiting text="Drawing the shared searches" /> : null}<Frame resource="flow" /></Stack>;
}

// ---- Overview ------------------------------------------------------------------------------------------------------

function NextUp({ next }) {
  return (
    <Card title="Next up" aside={<Lozenge appearance={next.tone}>{next.daysLabel}</Lozenge>}>
      <Stack space="space.200">
        <Stack space="space.050">
          <Text size="small">{keyCell(next.key)}</Text>
          <Heading size="small">{next.summary}</Heading>
          <Text color="color.text.subtle">{`Due ${day(next.dueLabel)} · ${next.stageLabel}`}</Text>
        </Stack>
        <Stack space="space.075">
          <MixBar mix={next.mix} />
          <Text size="small" color="color.text.subtle">{mixText(next.mix)}</Text>
        </Stack>
        <Inline><Button appearance="primary" onClick={() => router.navigate(`/browse/${next.key}`)}>{next.stage === 'ready' ? 'Review reply' : 'Open request'}</Button></Inline>
      </Stack>
    </Card>
  );
}

function Overview({ data }) {
  const w = data.workload;
  if (!data.next) return null;
  return (
    <Inline space="space.200" shouldWrap rowSpace="space.200" alignBlock="stretch">
      <Box xcss={side}><NextUp next={data.next} /></Box>
      <Box xcss={wide}>
        <Card title="Open requests by due day" aside={data.counts.overdue ? <Lozenge appearance="removed">{`${data.counts.overdue} overdue`}</Lozenge> : null}>
          <StackBarChart
            data={w.bars}
            xAccessor="day"
            yAccessor="n"
            colorAccessor="kind"
            colorPalette={WORK_COLORS.filter((c) => w.kinds.includes(c.key))}
            height={210}
            showBorder={false}
            hideMenu
          />
        </Card>
      </Box>
    </Inline>
  );
}

// ---- Tour ------------------------------------------------------------------------------------------------------------

const TOUR = [
  {
    title: 'Every request, by its legal due date',
    text: 'Requests are prepared as they arrive. The chart shows what is due each day and which replies are ready to send.',
    picture: (
      <Stack space="space.100">
        <Inline spread="space-between"><Text weight="semibold">Next up</Text><Lozenge appearance="moved">1 business day left</Lozenge></Inline>
        <MixBar mix={[{ key: 'published', n: 1 }, { key: 'partly', n: 1 }, { key: 'search', n: 4 }]} />
      </Stack>
    ),
  },
  {
    title: 'Start with Next up',
    text: 'It is the most urgent request with a reply waiting. Open it, check the reply, send it.',
    picture: <Inline alignInline="center" alignBlock="center" space="space.100"><Lozenge>Open</Lozenge><Text>→</Text><Lozenge appearance="inprogress">Check</Lozenge><Text>→</Text><Lozenge appearance="success">Send</Lozenge></Inline>,
  },
  {
    title: 'Search once, answer everyone',
    text: 'The Shared searches tab shows requests for the same records, so one search answers all of them.',
    picture: (
      <Inline space="space.100" alignInline="center" alignBlock="center">
        <Stack space="space.050"><Lozenge>Request</Lozenge><Lozenge>Request</Lozenge></Stack>
        <Text>→</Text>
        <Lozenge appearance="new">One search</Lozenge>
        <Text>→</Text>
        <Stack space="space.050"><Lozenge appearance="success">Reply</Lozenge><Lozenge appearance="success">Reply</Lozenge></Stack>
      </Inline>
    ),
  },
];

function App() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState(0);
  const tour = useTour();
  const load = async () => {
    setLoading(true);
    const r = await invoke('today.load');
    setData(r);
    setLoading(false);
    return r;
  };
  useEffect(() => { load().then((r) => tour.firstRun(r?.tour && r.enabled)); }, []);
  if (!data) return <Waiting text="Loading requests" />;
  if (data.error) return <Problem title="Requests did not load" text={data.error} onRetry={load} />;
  if (!data.enabled) return <EmptyState header="One Search is off in this project" description="An admin can turn it on in Space settings → One Search." />;
  thisYear = String(data.today || '').slice(-4);
  const askRovo = async () => {
    try {
      await rovo.open({ type: 'forge', agentKey: 'records-desk-agent', agentName: 'One Search', prompt: "What's due this week, and what must go out today?" });
    } catch (e) {
      flag('Rovo is not available on this site', 'info');
    }
  };
  return (
    <Stack space="space.300">
      {/* Short tab labels and a wrapping header keep the page whole beside the Rovo panel (about 600 px wide). */}
      <Inline spread="space-between" alignBlock="center" shouldWrap space="space.100">
        <Text color="color.text.subtle">{`${data.today} · ${data.office} · ${data.law}`}</Text>
        <ButtonGroup label="Page actions">
          <Button iconBefore="ai-agent" onClick={askRovo}>Ask Rovo</Button>
          <Button iconBefore="refresh" isDisabled={loading} onClick={load}>Refresh</Button>
          <Button appearance="subtle" onClick={tour.start}>Take the tour</Button>
        </ButtonGroup>
      </Inline>
      <Overview data={data} />
      <Tabs id="rd-today" onChange={(i) => setTab(i)}>
        <TabList>
          <Tab>{`Open (${data.open.length})`}</Tab>
          <Tab>{`Shared searches (${data.searches.length})`}</Tab>
          <Tab>{`Answered (${data.answered.length})`}</Tab>
        </TabList>
        <TabPanel><Box xcss={pad}><Requests rows={data.open} title="No open requests" description="New requests appear here as they arrive, prepared and sorted by due date." /></Box></TabPanel>
        <TabPanel><Box xcss={pad}>{/* Mounted when opened: a Frame in a hidden tab never draws. */}{tab === 1 ? <Searches rows={data.searches} /> : null}</Box></TabPanel>
        <TabPanel><Box xcss={pad}><Requests rows={data.answered} title="Nothing answered yet" description="Requests with every item answered appear here, ready to resolve." /></Box></TabPanel>
      </Tabs>
      <ModalTransition>{tour.open ? <Tour steps={TOUR} onClose={tour.close} /> : null}</ModalTransition>
    </Stack>
  );
}

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
