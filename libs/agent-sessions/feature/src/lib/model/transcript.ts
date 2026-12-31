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
} & (
  | { kind: 'user' | 'agent' | 'thinking'; text: string }
  | { kind: 'toolCall'; tool: string; input: ToolInput[] }
  | { kind: 'toolResult'; tool?: string; failed: boolean; text: string }
  /**
   * Internal entries of the tool, unknown ones, and lines that are not valid
   * JSON, which have no type.
   */
  | { kind: 'other'; type?: string; raw: string }
);

type Json = Record<string, unknown>;

/** Marks of user entries that the tool wrote itself. */
const INTERNAL_MARKS = ['isMeta', 'isCompactSummary'];

/**
 * Returns a function that reads the lines of a transcript in their order. The
 * format is internal to the tool and changes between its versions, so
 * everything unexpected becomes an entry of the kind `other`.
 */
export function transcriptReader(): (line: string) => TranscriptEntry[] {
  /** Names of the called tools, as the results only have the ID of the call. */
  const tools = new Map<unknown, string>();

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
    return readValue(value, line, tools);
  };
}

function readValue(
  value: unknown,
  line: string,
  tools: Map<unknown, string>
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
  return parts.map(part => ({
    ...readPart(part, role === 'user' ? 'user' : 'agent', tools),
    time,
  }));
}

function readPart(
  part: unknown,
  author: 'user' | 'agent',
  tools: Map<unknown, string>
): TranscriptEntry {
  if (isObject(part)) {
    const { type, text, thinking, name } = part;
    if (type === 'text' && isText(text)) {
      return { kind: author, text };
    }
    if (type === 'image') {
      return { kind: author, text: imageText(part) };
    }
    if (type === 'thinking' && isText(thinking)) {
      return { kind: 'thinking', text: thinking };
    }
    if (type === 'tool_use' && isText(name)) {
      tools.set(part['id'], name);
      return { kind: 'toolCall', tool: name, input: readInput(part['input']) };
    }
    if (type === 'tool_result') {
      return {
        kind: 'toolResult',
        tool: tools.get(part['tool_use_id']),
        failed: part['is_error'] === true,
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
