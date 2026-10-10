import { createId } from '@eam-js/components/ink';
import { ResearchItem, ResearchItemKind } from '../../model/note-body-format';

export function researchItem(
  kind: ResearchItemKind,
  values: Partial<ResearchItem> = {}
): ResearchItem {
  return {
    id: createId(),
    kind,
    title: '',
    url: '',
    text: '',
    comment: '',
    citation: '',
    assetId: null,
    fileName: null,
    mimeType: null,
    noteLink: null,
    tags: [],
    created: new Date().toISOString(),
    ...values,
  };
}

/**
 * Interprets text pasted or typed into the "add source" field: a URL becomes
 * a link (optionally followed by a quote), anything else a quote or a note.
 */
export function parseSourceInput(input: string): ResearchItem | null {
  const text = input.trim();
  if (!text) {
    return null;
  }
  const [first, ...rest] = text.split('\n');
  const url = first.trim().match(/^https?:\/\/\S+$/)?.[0];
  if (url) {
    let title = url;
    try {
      const parsed = new URL(url);
      title =
        parsed.hostname.replace(/^www\./, '') +
        decodeURIComponent(parsed.pathname).replace(/\/$/, '');
    } catch {
      // keep the URL
    }
    const quote = rest.join('\n').trim();
    return researchItem(quote ? 'quote' : 'link', { url, title, text: quote });
  }
  const isQuote =
    /^["“„«]/.test(text) || text.length > 80 || text.includes('\n');
  return isQuote
    ? researchItem('quote', { text: text.replace(/^["“„«]|["”“»]$/g, '') })
    : researchItem('note', { title: text });
}
