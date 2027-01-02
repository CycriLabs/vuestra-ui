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
}

/** The entries that match the selection, in their order. */
export function filterEntries(
  entries: readonly TranscriptEntry[],
  { kinds, failed }: EntrySelection
): TranscriptEntry[] {
  const shown = new Set<EntryFilter>(
    kinds.length > 0 || failed
      ? kinds
      : ENTRY_FILTERS.filter(filter => filter !== 'other')
  );
  return entries.filter(entry =>
    failed && (entry.kind === 'toolCall' || entry.kind === 'toolResult')
      ? entry.failed
      : shown.has(FILTER_OF_KIND[entry.kind])
  );
}
