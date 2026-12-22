// Pieces the three screens share: cards, the item bar, facts, and the first-run tour.
import React, { useState } from 'react';
import {
  Box, Button, Heading, Inline, Modal, ModalBody, ModalFooter, ModalHeader, ModalTitle, SectionMessage, Spinner, Stack, Text as ForgeText,
  xcss,
} from '@forge/react';
import { invoke, showFlag } from '@forge/bridge';

/**
 * Text without the margin that Jira and Forge add between paragraphs, so every gap comes from the Stack around it.
 * Use it for all text on the three screens.
 */
export const Text = (props) => <ForgeText as="span" {...props} />;

export const card = xcss({
  padding: 'space.200',
  borderRadius: 'radius.large',
  borderWidth: 'border.width',
  borderStyle: 'solid',
  borderColor: 'color.border',
  backgroundColor: 'elevation.surface',
  height: '100%',
});

export function Card({ title, aside, children }) {
  return (
    <Box xcss={card}>
      <Stack space="space.150">
        {title ? (
          <Inline spread="space-between" alignBlock="center" space="space.100">
            <Heading size="xsmall">{title}</Heading>
            {aside || null}
          </Inline>
        ) : null}
        {children}
      </Stack>
    </Box>
  );
}

const waitBox = xcss({ paddingBlock: 'space.300' });

/** Something is on its way: a spinner and what it is. */
export function Waiting({ text }) {
  return (
    <Box xcss={waitBox}>
      <Inline space="space.100" alignBlock="center" alignInline="center">
        <Spinner size="small" label={text} />
        <Text color="color.text.subtle">{text}</Text>
      </Inline>
    </Box>
  );
}

/** Something failed: what happened, and a way to try again. */
export function Problem({ title, text, onRetry }) {
  return (
    <Stack space="space.150">
      <SectionMessage appearance="error" title={title}><Text>{text}</Text></SectionMessage>
      <Inline><Button iconBefore="refresh" onClick={onRetry}>Try again</Button></Inline>
    </Stack>
  );
}

export function flag(title, type = 'success', description) {
  try {
    showFlag({ id: `rd-${Date.now()}`, title, description, type, isAutoDismiss: true });
  } catch (e) {
    // flags are optional
  }
}

/** Where an item's answer comes from: one colour per outcome, the same in the bar, the charts and the lozenges. */
export const OUTCOME = {
  published: { tone: 'success', bg: 'color.background.success.bold' },
  partly: { tone: 'success', bg: 'color.background.accent.teal.subtle' },
  shared: { tone: 'new', bg: 'color.background.discovery.bold' },
  search: { tone: 'inprogress', bg: 'color.background.information.bold' },
  clarify: { tone: 'moved', bg: 'color.background.warning.bold' },
  done: { tone: 'default', bg: 'color.background.neutral.bold' },
};

/** "1 published · 4 to search" */
export const mixText = (mix) => (mix || []).map((m) => `${m.n} ${m.short}`.replace(/ /g, '\u00a0')).join(' · ');

/** The items as one bar: how much is answered already and how much is work. */
export function MixBar({ mix }) {
  if (!mix || mix.length < 2) return null; // one kind is said better by its label
  const total = mix.reduce((n, m) => n + m.n, 0);
  return (
    <Inline space="space.025">
      {mix.map((m) => (
        <Box
          key={m.key}
          xcss={xcss({ width: `${Math.round((m.n / total) * 1000) / 10}%`, height: '8px', borderRadius: 'radius.small', backgroundColor: OUTCOME[m.key].bg })}
        />
      ))}
    </Inline>
  );
}

// ---- Tour ------------------------------------------------------------------------------------------------------

const picture = xcss({ padding: 'space.300', borderRadius: 'radius.large', backgroundColor: 'elevation.surface.sunken' });
const dot = (on) => xcss({ width: '8px', height: '8px', borderRadius: 'radius.full', backgroundColor: on ? 'color.background.brand.bold' : 'color.background.neutral' });

/**
 * A short tour in a dialog: a picture made of the screen's own components, a title and a sentence per step.
 * @param steps [{ title, text, picture }]
 */
export function Tour({ steps, onClose }) {
  const [i, setI] = useState(0);
  const step = steps[i];
  const last = i === steps.length - 1;
  return (
    <Modal onClose={onClose} width="small">
      <ModalHeader><ModalTitle>{step.title}</ModalTitle></ModalHeader>
      <ModalBody>
        <Stack space="space.200">
          <Box xcss={picture}>{step.picture}</Box>
          <Text>{step.text}</Text>
          <Inline space="space.075" alignInline="center">
            {steps.map((s, n) => <Box key={s.title} xcss={dot(n === i)} />)}
          </Inline>
        </Stack>
      </ModalBody>
      <ModalFooter>
        {i === 0
          ? <Button appearance="subtle" onClick={onClose}>Skip</Button>
          : <Button appearance="subtle" onClick={() => setI(i - 1)}>Back</Button>}
        <Button appearance="primary" onClick={() => (last ? onClose() : setI(i + 1))}>{last ? 'Done' : 'Next'}</Button>
      </ModalFooter>
    </Modal>
  );
}

/** Opens the tour on this person's first visit to the screen, and again whenever they ask for it. */
export function useTour() {
  const [open, setOpen] = useState(false);
  return {
    open,
    start: () => setOpen(true),
    close: () => setOpen(false),
    // Called with a screen's loaded data. Remembered as soon as it is shown, so it never greets the same person twice.
    firstRun: (due) => {
      if (!due) return;
      setOpen(true);
      invoke('tour.seen').catch(() => {});
    },
  };
}

// ---- The clock ---------------------------------------------------------------------------------------------------

const DAY_LOOK = {
  received: { bg: 'color.background.neutral', fg: 'color.text.subtle' },
  past: { bg: 'color.background.neutral', fg: 'color.text.subtlest' },
  today: { bg: 'color.background.brand.bold', fg: 'color.text.inverse' },
  left: { bg: 'color.background.selected', fg: 'color.text.selected' },
  late: { bg: 'color.background.danger', fg: 'color.text.danger' },
};
const DUE_LOOK = { default: ['color.background.success', 'color.text.success', 'color.border.success'], moved: ['color.background.warning', 'color.text.warning', 'color.border.warning'], removed: ['color.background.danger.bold', 'color.text.inverse', 'color.border.danger'] };

/** One box per day that counts, from the day the request arrived to its due date. Days off show as a gap. */
export function ClockStrip({ clock, tone = 'default', note = true }) {
  if (!clock) return null;
  const skipped = note && clock.skips.length ? `Skips ${clock.skips.map((s) => `${s.label} (${s.name})`).join(', ')}` : null;
  if (!clock.days) {
    const pct = Math.min(100, Math.max(0, Math.round((clock.used / Math.max(1, clock.total)) * 100)));
    return (
      <Stack space="space.050">
        <Box xcss={xcss({ height: '8px', width: '100%', borderRadius: 'radius.full', backgroundColor: 'color.background.selected', overflow: 'hidden' })}>
          <Box xcss={xcss({ height: '8px', width: `${pct}%`, backgroundColor: tone === 'removed' ? 'color.background.danger.bold' : 'color.background.brand.bold' })} />
        </Box>
        <Text size="small" color="color.text.subtlest">{`Day ${Math.min(clock.used + 1, clock.total)} of ${clock.total}`}</Text>
      </Stack>
    );
  }
  const dense = clock.days.length > 8;
  return (
    <Stack space="space.075">
      <Inline space="space.025" alignBlock="stretch">
        {clock.days.map((d) => {
          const due = DUE_LOOK[tone] || DUE_LOOK.default;
          const isToday = d.state === 'today';
          const look = d.due && !isToday ? { bg: due[0], fg: due[1] } : DAY_LOOK[d.state];
          return (
            <Box
              key={d.date}
              xcss={xcss({
                flexGrow: 1,
                width: '10px',
                marginInlineStart: d.gap ? 'space.100' : 'space.0',
                paddingBlock: 'space.050',
                borderRadius: 'radius.small',
                backgroundColor: look.bg,
                borderWidth: 'border.width',
                borderStyle: 'solid',
                borderColor: d.due ? due[2] : 'color.border.inverse',
                textAlign: 'center',
              })}
            >
              <Stack alignInline="center" space="space.0">
                <Text as="span" size="small" color={look.fg} align="center">{dense ? d.dow.slice(0, 1) : d.dow}</Text>
                <Text as="span" size="small" weight="semibold" color={look.fg} align="center">{String(d.num)}</Text>
              </Stack>
            </Box>
          );
        })}
      </Inline>
      <Inline spread="space-between">
        <Text size="small" color="color.text.subtlest">Received</Text>
        <Text size="small" color="color.text.subtlest">{clock.days.some((d) => d.state === 'late') ? 'Today' : 'Due'}</Text>
      </Inline>
      {skipped ? <Text size="small" color="color.text.subtlest">{skipped}</Text> : null}
    </Stack>
  );
}

