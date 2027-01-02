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
    filterEntries(ENTRIES, { kinds, failed }).map(({ entry, position }) => {
      expect(ENTRIES[position - 1]).toBe(entry);
      return ENTRIES.indexOf(entry);
    });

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

  it('should show other entries in addition to the default', () => {
    const selection = { kinds: [], failed: false, withOther: true };
    expect(filterEntries(ENTRIES, selection)).toHaveLength(ENTRIES.length);
  });

  describe('texts around messages', () => {
    const user: TranscriptEntry = { kind: 'user', text: 'Go on' };
    const agent = (text: string): TranscriptEntry => ({ kind: 'agent', text });
    const thought: TranscriptEntry = { kind: 'thinking', text: 'Hm' };
    const conversation = [
      user,
      ...tool(false),
      agent('One'),
      thought,
      agent('Two'),
      ...tool(true),
      user,
      { kind: 'automatic', text: 'Done' } as const,
      user,
      thought,
      agent('Three'),
      user,
    ];
    const texts = (kinds: EntryFilter[], failed = false) =>
      filterEntries(conversation, { kinds, failed })
        .filter(({ entry }) => entry.kind === 'user')
        .map(({ before, after }) => [before?.text, after?.text]);

    it('should be the nearest ones of the agent', () => {
      const expected = [
        [undefined, 'One'],
        ['Two', 'Three'],
        ['Two', 'Three'],
        ['Three', undefined],
      ];
      expect(texts(['user'])).toEqual(expected);
      expect(texts(['user', 'thinking'], true)).toEqual(expected);
      expect(
        filterEntries(conversation, { kinds: ['user'], failed: false })[1]
          .before?.position
      ).toBe(6);
    });

    it.each<[EntryFilter[]]>([[[]], [['user', 'agent']]])(
      'should be left out with the kinds %j',
      kinds => {
        expect(texts(kinds).flat().filter(Boolean)).toEqual([]);
      }
    );

    it('should not be added to automatic messages', () => {
      const [shown] = filterEntries(conversation, {
        kinds: ['automatic', 'user'],
        failed: false,
      }).filter(({ entry }) => entry.kind === 'automatic');
      expect(shown.before).toBeUndefined();
      expect(shown.after).toBeUndefined();
    });
  });
});
