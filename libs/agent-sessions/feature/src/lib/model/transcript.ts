/** One value a tool was called with. */
export interface ToolInput {
  name: string;
  value: string;
}

/**
 * Something to show from a transcript. One line can hold several of them, e.g.
 * a text and a tool call.
 */
export type TranscriptEntry = {
  /** ISO timestamp, if the line has a valid one. */
  time?: string;
} &
  /** `automatic` are texts in the name of the user that no person has typed. */
  (| { kind: 'user' | 'automatic' | 'agent' | 'thinking'; text: string }
    /** The call has failed if its result says so. */
    | { kind: 'toolCall'; tool: string; input: ToolInput[]; failed: boolean }
    | { kind: 'toolResult'; tool?: string; failed: boolean; text: string }
    /**
     * Internal entries of the tool, unknown ones, and lines that are not valid
     * JSON, which have no type.
     */
    | { kind: 'other'; type?: string; raw: string }
  );

type Json = Record<string, unknown>;
type ToolCall = Extract<TranscriptEntry, { kind: 'toolCall' }>;
type Author = 'user' | 'automatic' | 'agent';

/** Marks of user entries that the tool wrote itself. */
const INTERNAL_MARKS = ['isMeta', 'isCompactSummary'];

/**
 * Starts of texts that no person has typed, for lines that do not name their
 * origin. What a person has entered, e.g. `<bash-input>`, is not among them.
 */
const AUTOMATIC_TEXT =
  /^<(task-notification|(local-command|bash)-(stdout|stderr))>/;

/**
 * Returns a function that reads the lines of a transcript in their order. The
 * format is internal to the tool and changes between its versions, so
 * everything unexpected becomes an entry of the kind `other`.
 */
export function transcriptReader(): (line: string) => TranscriptEntry[] {
  /** Calls by their ID, which is all that the results know of them. */
  const calls = new Map<unknown, ToolCall>();

  return line => {
    if (!line.trim()) {
      return [];
    }
    let value: unknown;
    try {
      value = JSON.parse(line);
    } catch {
      return [{ kind: 'other', raw: line }];
    }
    return readValue(value, line, calls);
  };
}

function readValue(
  value: unknown,
  line: string,
  calls: Map<unknown, ToolCall>
): TranscriptEntry[] {
  const entry = isObject(value) ? value : {};
  const time = readTime(entry['timestamp']);
  const type = [entry['type'], entry['subtype']].filter(isText).join(' · ');
  const other: TranscriptEntry = {
    kind: 'other',
    type: type || typeof value,
    raw: line,
    time,
  };

  const role = entry['type'];
  const message = entry['message'];
  if (
    (role !== 'user' && role !== 'assistant') ||
    !isObject(message) ||
    INTERNAL_MARKS.some(mark => entry[mark] === true)
  ) {
    return [other];
  }

  const content = message['content'];
  const parts = isText(content) ? [{ type: 'text', text: content }] : content;
  if (!Array.isArray(parts) || parts.length === 0) {
    return [other];
  }
  const author = role === 'user' ? readAuthor(entry['origin']) : 'agent';
  // assigned, as a result changes the entry of its call later
  return parts.map(part =>
    Object.assign(readPart(part, author, calls), { time })
  );
}

/** Who has written a user entry; `undefined` if the line does not say it. */
function readAuthor(origin: unknown): 'user' | 'automatic' | undefined {
  const kind = isObject(origin) ? origin['kind'] : undefined;
  if (!isText(kind)) {
    return undefined;
  }
  return kind === 'human' ? 'user' : 'automatic';
}

/** Only what is known not to come from a person is automatic. */
function guessAuthor(text: string): Author {
  return AUTOMATIC_TEXT.test(text) ? 'automatic' : 'user';
}

function readPart(
  part: unknown,
  author: Author | undefined,
  calls: Map<unknown, ToolCall>
): TranscriptEntry {
  if (isObject(part)) {
    const { type, text, thinking, name } = part;
    if (type === 'text' && isText(text)) {
      return { kind: author ?? guessAuthor(text), text };
    }
    if (type === 'image') {
      return { kind: author ?? 'user', text: imageText(part) };
    }
    if (type === 'thinking' && isText(thinking)) {
      return { kind: 'thinking', text: thinking };
    }
    if (type === 'tool_use' && isText(name)) {
      const call: ToolCall = {
        kind: 'toolCall',
        tool: name,
        input: readInput(part['input']),
        failed: false,
      };
      calls.set(part['id'], call);
      return call;
    }
    if (type === 'tool_result') {
      const call = calls.get(part['tool_use_id']);
      const failed = part['is_error'] === true;
      if (call && failed) {
        call.failed = true;
      }
      return {
        kind: 'toolResult',
        tool: call?.tool,
        failed,
        text: readResult(part['content']),
      };
    }
  }
  const type = isObject(part) && isText(part['type']) ? part['type'] : '';
  return { kind: 'other', type: type || typeof part, raw: toText(part) };
}

function readInput(input: unknown): ToolInput[] {
  if (input === undefined || input === null) {
    return [];
  }
  return isObject(input)
    ? Object.entries(input).map(([name, value]) => ({
        name,
        value: toText(value),
      }))
    : [{ name: 'input', value: toText(input) }];
}

function readResult(content: unknown): string {
  if (content === undefined || content === null) {
    return '';
  }
  return Array.isArray(content)
    ? content.map(readResultPart).join('\n')
    : toText(content);
}

function readResultPart(part: unknown): string {
  if (isObject(part)) {
    if (part['type'] === 'text' && typeof part['text'] === 'string') {
      return part['text'];
    }
    if (part['type'] === 'image') {
      return imageText(part);
    }
  }
  return toText(part);
}

/** Stands for an image, which is not shown, e.g. `[image/png]`. */
function imageText({ source }: Json): string {
  const { media_type, url } = isObject(source) ? source : {};
  return `[${[url, media_type].find(isText) ?? 'image'}]`;
}

function readTime(value: unknown): string | undefined {
  return isText(value) && !Number.isNaN(Date.parse(value)) ? value : undefined;
}

function toText(value: unknown): string {
  return typeof value === 'string'
    ? value
    : (JSON.stringify(value, null, 2) ?? '');
}

function isObject(value: unknown): value is Json {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isText(value: unknown): value is string {
  return typeof value === 'string' && value.trim() !== '';
}
