import { TranscriptEntry } from './transcript';
import { EntryFilter, filterEntries } from './transcript-filter';

const tool = (failed: boolean): TranscriptEntry[] => [
  { kind: 'toolCall', tool: 'Bash', input: [], failed },
  { kind: 'toolResult', tool: 'Bash', failed, text: '' },
];
const ENTRIES: TranscriptEntry[] = [
  { kind: 'user', text: 'Hello' },
  { kind: 'automatic', text: 'Done' },
  { kind: 'thinking', text: 'Hm' },
  { kind: 'agent', text: 'Hi' },
  ...tool(false),
  ...tool(true),
  { kind: 'other', raw: '{}' },
];

describe('filterEntries', () => {
  const shown = (kinds: EntryFilter[], failed = false) =>
    filterEntries(ENTRIES, { kinds, failed }).map(entry =>
      ENTRIES.indexOf(entry)
    );

  it.each<[EntryFilter[], boolean, number[]]>([
    [[], false, [0, 1, 2, 3, 4, 5, 6, 7]],
    [['user'], false, [0]],
    [['automatic'], false, [1]],
    [['thinking'], false, [2]],
    [['agent'], false, [3]],
    [['tools'], false, [4, 5, 6, 7]],
    [['other'], false, [8]],
    [['other', 'user', 'tools'], false, [0, 4, 5, 6, 7, 8]],
    [[], true, [6, 7]],
    [['tools'], true, [6, 7]],
    [['user', 'agent'], true, [0, 3, 6, 7]],
  ])('should show %j with only failed tools: %s', (kinds, failed, expected) => {
    expect(shown(kinds, failed)).toEqual(expected);
  });
});
