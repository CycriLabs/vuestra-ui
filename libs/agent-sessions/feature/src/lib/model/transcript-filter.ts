import { TranscriptEntry } from './transcript';

/** Kinds of entries the reader can choose, in the order they are offered. */
export const ENTRY_FILTERS = [
  'user',
  'agent',
  'thinking',
  'tools',
  'automatic',
  'other',
] as const;
export type EntryFilter = (typeof ENTRY_FILTERS)[number];

const FILTER_OF_KIND: Record<TranscriptEntry['kind'], EntryFilter> = {
  user: 'user',
  agent: 'agent',
  thinking: 'thinking',
  toolCall: 'tools',
  toolResult: 'tools',
  automatic: 'automatic',
  other: 'other',
};

export interface EntrySelection {
  /** The chosen kinds; without any, everything except `other` is shown. */
  kinds: readonly EntryFilter[];
  /**
   * Limits the tools to failed ones, and shows them in addition to the chosen
   * kinds. Without any kind, only they are shown.
   */
  failed: boolean;
  /** Shows `other` as well if nothing is chosen. */
  withOther?: boolean;
}

/** A text of the agent and its position in the complete transcript. */
export interface AgentText {
  text: string;
  position: number;
}

export interface ShownEntry {
  entry: TranscriptEntry;
  /** Position in the complete transcript, starting with 1. */
  position: number;
  /** The nearest texts of the agent around a message of the user. */
  before?: AgentText;
  after?: AgentText;
}

/**
 * The entries that match the selection, in their order. If the messages of the
 * user are chosen without those of the agent, they get the texts around them.
 */
export function filterEntries(
  entries: readonly TranscriptEntry[],
  { kinds, failed, withOther = false }: EntrySelection
): ShownEntry[] {
  const filters = new Set<EntryFilter>(
    kinds.length > 0 || failed
      ? kinds
      : ENTRY_FILTERS.filter(filter => withOther || filter !== 'other')
  );
  const withTexts = filters.has('user') && !filters.has('agent');

  const shown: ShownEntry[] = [];
  let before: AgentText | undefined;
  /** Messages that no text of the agent has followed yet. */
  let waiting: ShownEntry[] = [];
  entries.forEach((entry, index) => {
    const position = index + 1;
    if (withTexts && entry.kind === 'agent') {
      const text = { text: entry.text, position };
      waiting.forEach(message => (message.after = text));
      waiting = [];
      before = text;
    }
    const matches =
      failed && (entry.kind === 'toolCall' || entry.kind === 'toolResult')
        ? entry.failed
        : filters.has(FILTER_OF_KIND[entry.kind]);
    if (!matches) {
      return;
    }
    const item: ShownEntry = { entry, position };
    if (withTexts && entry.kind === 'user') {
      item.before = before;
      waiting.push(item);
    }
    shown.push(item);
  });
  return shown;
}
