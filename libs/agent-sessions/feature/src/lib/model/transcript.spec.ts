import { AgentSessionFileDto } from '@vuestra/agent-sessions/api';
import { transcriptReader } from './transcript';
import { transcriptFiles, transcriptKind } from './transcript-file';

const TIME = '2026-11-02T09:00:00Z';

function read(...lines: unknown[]) {
  const reader = transcriptReader();
  return lines.flatMap(line =>
    reader(typeof line === 'string' ? line : JSON.stringify(line))
  );
}

const message = (type: string, content: unknown, other = {}) => ({
  type,
  timestamp: TIME,
  message: { content },
  ...other,
});

describe('transcriptReader', () => {
  it('should read messages and thoughts', () => {
    expect(
      read(
        message('user', 'Add a login page'),
        message('assistant', [
          { type: 'thinking', thinking: 'Look at the design' },
          { type: 'text', text: 'Done' },
        ])
      )
    ).toEqual([
      { kind: 'user', text: 'Add a login page', time: TIME },
      { kind: 'thinking', text: 'Look at the design', time: TIME },
      { kind: 'agent', text: 'Done', time: TIME },
    ]);
  });

  it('should name the tool of a result', () => {
    expect(
      read(
        message('assistant', [
          {
            type: 'tool_use',
            id: 't1',
            name: 'Bash',
            input: { command: 'a\nb', timeout: 5 },
          },
        ]),
        message('user', [
          {
            type: 'tool_result',
            tool_use_id: 't1',
            is_error: true,
            content: [
              { type: 'text', text: 'failed' },
              { type: 'image', source: { media_type: 'image/png' } },
              { type: 'new' },
            ],
          },
        ])
      )
    ).toEqual([
      {
        kind: 'toolCall',
        tool: 'Bash',
        input: [
          { name: 'command', value: 'a\nb' },
          { name: 'timeout', value: '5' },
        ],
        failed: true,
        time: TIME,
      },
      {
        kind: 'toolResult',
        tool: 'Bash',
        failed: true,
        text: 'failed\n[image/png]\n{\n  "type": "new"\n}',
        time: TIME,
      },
    ]);
  });

  it.each([
    ['an unknown type', { type: 'brand-new' }, 'brand-new'],
    ['a subtype', { type: 'system', subtype: 'turn' }, 'system · turn'],
    ['no type', { a: 1 }, 'object'],
    ['a type that is no text', { type: { a: 1 } }, 'object'],
    ['no message', { type: 'user' }, 'user'],
    ['a message of a wrong type', { type: 'user', message: 'x' }, 'user'],
    ['no content', { type: 'assistant', message: {} }, 'assistant'],
    ['empty content', message('assistant', []), 'assistant'],
    ['a text of the tool', message('user', 'x', { isMeta: true }), 'user'],
    ['a summary', message('user', 'x', { isCompactSummary: true }), 'user'],
    ['an unknown part', message('assistant', [{ type: 'new' }]), 'new'],
    [
      'an empty thought',
      message('assistant', [{ type: 'thinking' }]),
      'thinking',
    ],
    ['a part that is null', message('assistant', [null]), 'object'],
    [
      'a call without name',
      message('assistant', [{ type: 'tool_use' }]),
      'tool_use',
    ],
    ['no object', 'null', 'object'],
    ['a number', '5', 'number'],
  ])('should keep an entry with %s as other', (_, line, type) => {
    expect(read(line)).toEqual([
      expect.objectContaining({ kind: 'other', type }),
    ]);
  });

  const NOTIFICATION = '<task-notification>Done</task-notification>';
  it.each([
    ['a person', 'Hello', { origin: { kind: 'human' } }, 'user'],
    // a person can type it as well
    ['a person', NOTIFICATION, { origin: { kind: 'human' } }, 'user'],
    ...[
      'task-notification',
      'peer',
      'channel',
      'coordinator',
      'auto-continuation',
      'brand-new',
    ].map(kind => [kind, 'Hello', { origin: { kind } }, 'automatic'] as const),
    ...[
      NOTIFICATION,
      '<local-command-stdout>a</local-command-stdout>',
      '<local-command-stderr>a</local-command-stderr>',
      '<bash-stdout>a</bash-stdout><bash-stderr></bash-stderr>',
      '<bash-stderr>a</bash-stderr>',
    ].map(text => ['nobody', text, {}, 'automatic'] as const),
    ['nobody', 'Hello', {}, 'user'],
    ['nobody', '<command-name>/cost</command-name>', {}, 'user'],
    ['nobody', '<bash-input>ls</bash-input>', {}, 'user'],
    ['nobody', `See ${NOTIFICATION}`, {}, 'user'],
    ['an origin without kind', 'Hello', { origin: {} }, 'user'],
  ] as const)('should sort a text of %s: %s', (_, text, other, kind) => {
    expect(read(message('user', text, other))).toEqual([
      { kind, text, time: TIME },
    ]);
  });

  it('should not take results for automatic messages', () => {
    const part = { type: 'tool_result', content: '<bash-stdout>a' };
    expect(
      read(message('user', [part], { origin: { kind: 'peer' } }))[0].kind
    ).toBe('toolResult');
  });

  it('should keep invalid lines without a type and read the others', () => {
    expect(read('{"type":"us', '', message('user', 'Hello'))).toEqual([
      { kind: 'other', raw: '{"type":"us' },
      { kind: 'user', text: 'Hello', time: TIME },
    ]);
  });

  it('should leave out an invalid time', () => {
    expect(
      read(message('user', 'Hello', { timestamp: 'yesterday' }))[0].time
    ).toBeUndefined();
  });
});

describe('transcriptKind', () => {
  it.each([
    ['session-1.jsonl', 'main'],
    ['session-1.jsonl.gz', 'main'],
    ['session-1/subagents/agent-1.jsonl.gz', 'subagent'],
    ['subagents/agent-1.jsonl', 'subagent'],
    ['session-1/other.jsonl', null],
    ['session-1/subagents/calls/a.jsonl', null],
    ['session-1/subagents/agent-1.meta.json', null],
    ['notes.jsonl.txt', null],
  ])('should decide by the name %s', (name, kind) => {
    expect(transcriptKind(name)).toBe(kind);
  });

  it('should list the main transcripts first', () => {
    const files = ['a/subagents/x.jsonl', 'a.txt', 'b.jsonl', 'c.jsonl.gz'].map(
      name => ({ name }) as AgentSessionFileDto
    );
    expect(transcriptFiles(files).map(({ name }) => name)).toEqual([
      'b.jsonl',
      'c.jsonl.gz',
      'a/subagents/x.jsonl',
    ]);
  });
});
