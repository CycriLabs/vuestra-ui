import { extractHashtags } from './note-meta';

const MAX_TITLE = 80;
const URL_PATTERN = /\bhttps?:\/\/[^\s<>"]+[^\s<>".,;:!?)\]]/g;

export interface CapturedNote {
  name: string;
  html: string;
  tags: string[];
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Escapes text and turns URLs into links. */
export function linkify(text: string): string {
  let result = '';
  let last = 0;
  for (const match of text.matchAll(URL_PATTERN)) {
    const index = match.index ?? 0;
    result += escapeHtml(text.slice(last, index));
    const url = escapeHtml(match[0]);
    result += `<a href="${url}" rel="noopener noreferrer" target="_blank">${url}</a>`;
    last = index + match[0].length;
  }
  return result + escapeHtml(text.slice(last));
}

/** Plain text lines as Quill-compatible paragraphs. */
export function textToHtml(text: string): string {
  return text
    .split('\n')
    .map(line => (line.trim() ? `<p>${linkify(line)}</p>` : '<p><br></p>'))
    .join('');
}

/**
 * Turns quickly captured text into a note: a short first line becomes the
 * title, `#hashtags` become tags.
 */
export function captureToNote(text: string): CapturedNote {
  const trimmed = text.trim();
  const tags = extractHashtags(trimmed);
  const [first, ...rest] = trimmed.split('\n');
  const firstLine = first.trim();
  // tags are kept as tags, the title reads better without them
  const untagged =
    firstLine
      .replace(/(^|\s)#[\p{L}\p{N}_\-/]+/gu, '')
      .replace(/\s+/g, ' ')
      .trim() || firstLine;
  const isUrl = /^https?:\/\/\S+$/.test(firstLine);

  if (rest.length > 0 && firstLine.length <= MAX_TITLE && !isUrl) {
    return {
      name: untagged,
      html: textToHtml(rest.join('\n').replace(/^\n+/, '')),
      tags,
    };
  }
  let name = untagged;
  if (isUrl) {
    try {
      name = new URL(firstLine).hostname.replace(/^www\./, '');
    } catch {
      // keep the URL itself
    }
  } else if (name.length > MAX_TITLE) {
    name = `${name.slice(0, MAX_TITLE).replace(/\s+\S*$/, '')}…`;
  }
  return { name, html: textToHtml(trimmed), tags };
}
