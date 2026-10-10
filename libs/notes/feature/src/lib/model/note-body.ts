import { NoteDto, NoteType } from '@eam-js/notes/api';
import { CanvasDocument, canvasText } from '@eam-js/components/canvas';
import { createId } from '@eam-js/components/ink';
import { pdfAnnotationText } from '@eam-js/components/pdf-annotator';
import {
  CanvasBody,
  NOTE_BODY_VERSION,
  PageBlock,
  PageBody,
  PdfBody,
  ResearchBody,
} from './note-body-format';

/** Upper bound of searchable text sent to the backend per note. */
const MAX_PLAIN_TEXT = 200_000;

export function emptyPage(html = ''): PageBody {
  return {
    version: NOTE_BODY_VERSION,
    kind: 'page',
    blocks: [{ id: createId(), type: 'text', html }],
  };
}

export function emptyCanvas(): CanvasBody {
  return {
    version: NOTE_BODY_VERSION,
    kind: 'canvas',
    viewport: { x: 0, y: 0, zoom: 1 },
    items: [],
    strokes: [],
  };
}

/** Content for the generic canvas; note cards become link items. */
export function canvasDocument(body: CanvasBody): CanvasDocument {
  return {
    viewport: body.viewport,
    strokes: body.strokes,
    items: body.items.map(item => {
      if (item.type !== 'note') {
        return item;
      }
      const { noteLink, ...rest } = item;
      return { ...rest, type: 'link', ref: noteLink };
    }),
  };
}

/**
 * Body of the content of the generic canvas; link items are stored as note
 * links, so the backend finds them for backlinks.
 */
export function fromCanvasDocument(document: CanvasDocument): CanvasBody {
  return {
    version: NOTE_BODY_VERSION,
    kind: 'canvas',
    viewport: document.viewport,
    strokes: document.strokes,
    items: document.items.map(item => {
      if (item.type !== 'link') {
        return item;
      }
      const { ref, ...rest } = item;
      return { ...rest, type: 'note', noteLink: ref };
    }),
  };
}

export function emptyResearch(): ResearchBody {
  return {
    version: NOTE_BODY_VERSION,
    kind: 'research',
    question: '',
    items: [],
  };
}

export function emptyPdf(assetId: string, fileName: string): PdfBody {
  return {
    version: NOTE_BODY_VERSION,
    kind: 'pdf',
    assetId,
    fileName,
    pageCount: 0,
    pages: {},
    bookmarks: [],
    lastPage: 1,
  };
}

export function noteType(note: Pick<NoteDto, 'type'>): NoteType {
  return note.type ?? 'PAGE';
}

function parse<T>(raw: string | null | undefined): T | null {
  if (!raw) {
    return null;
  }
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

/**
 * Page body of a note. Notes created before bodies existed (e.g. the notes of
 * finance transactions) only have HTML content, which becomes a text block.
 */
export function pageBody(note: NoteDto): PageBody {
  const body = parse<PageBody>(note.body);
  return body?.kind === 'page' ? body : emptyPage(note.content ?? '');
}

export function canvasBody(note: NoteDto): CanvasBody {
  const body = parse<CanvasBody>(note.body);
  return body?.kind === 'canvas' ? body : emptyCanvas();
}

export function researchBody(note: NoteDto): ResearchBody {
  const body = parse<ResearchBody>(note.body);
  return body?.kind === 'research' ? body : emptyResearch();
}

export function pdfBody(note: NoteDto): PdfBody | null {
  const body = parse<PdfBody>(note.body);
  return body?.kind === 'pdf' ? body : null;
}

/** HTML of all text blocks, stored as `content` for previews and search. */
export function pageContent(body: PageBody): string {
  return body.blocks
    .filter(block => block.type === 'text')
    .map(block => block.html)
    .join('\n');
}

export function htmlToText(html: string): string {
  if (!html) {
    return '';
  }
  const doc = new DOMParser().parseFromString(html, 'text/html');
  doc.querySelectorAll('p, li, h1, h2, h3, blockquote, pre, br').forEach(el => {
    el.append('\n');
  });
  return (doc.body.textContent ?? '').replace(/\n{3,}/g, '\n\n').trim();
}

function blockText(block: PageBlock): string {
  switch (block.type) {
    case 'text':
      return htmlToText(block.html);
    case 'image':
      return block.caption;
    case 'audio':
      return [block.title, ...block.markers.map(m => m.label)].join('\n');
    case 'file':
      return block.fileName;
    default:
      return '';
  }
}

/**
 * Searchable text of a note, combining its content and all text in its body.
 * `extra` is appended, e.g. the extracted text of a PDF.
 */
export function plainText(
  content: string,
  body: PageBody | CanvasBody | ResearchBody | PdfBody | null,
  extra = ''
): string {
  const parts: string[] = [];
  switch (body?.kind) {
    case 'page':
      parts.push(...body.blocks.map(blockText));
      break;
    case 'canvas':
      parts.push(htmlToText(content), canvasText(canvasDocument(body)));
      break;
    case 'research':
      parts.push(
        body.question,
        htmlToText(content),
        ...body.items.flatMap(item => [
          item.title,
          item.url,
          item.text,
          item.comment,
          item.citation,
          item.tags.join(' '),
        ])
      );
      break;
    case 'pdf':
      parts.push(
        htmlToText(content),
        body.fileName,
        pdfAnnotationText(body.pages)
      );
      break;
    default:
      parts.push(htmlToText(content));
  }
  parts.push(extra);
  return parts.filter(Boolean).join('\n').slice(0, MAX_PLAIN_TEXT);
}

/** Parsed body of a note according to its type. */
export function bodyOf(
  note: NoteDto
): PageBody | CanvasBody | ResearchBody | PdfBody | null {
  switch (noteType(note)) {
    case 'CANVAS':
      return canvasBody(note);
    case 'RESEARCH':
      return researchBody(note);
    case 'PDF':
      return pdfBody(note);
    default:
      return pageBody(note);
  }
}
