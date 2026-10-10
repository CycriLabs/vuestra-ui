import { AudioMarker } from '@eam-js/components/audio';
import {
  CanvasImageItem,
  CanvasTextItem,
  CanvasViewport,
} from '@eam-js/components/canvas';
import { InkStroke } from '@eam-js/components/ink';
import { PdfPageAnnotations } from '@eam-js/components/pdf-annotator';

/**
 * Structured content of a note, serialized as JSON into `NoteDto.body`. The
 * backend treats it as opaque, except for note links (`"noteLink": "<id>"`)
 * which it extracts for backlinks.
 */
export type NoteBody = PageBody | CanvasBody | ResearchBody | PdfBody;

export const NOTE_BODY_VERSION = 1;

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export interface PageBody {
  version: number;
  kind: 'page';
  blocks: PageBlock[];
}

export type PageBlock =
  | TextBlock
  | InkBlock
  | ImageBlock
  | AudioBlock
  | FileBlock
  | NoteRefBlock;

export type PageBlockType = PageBlock['type'];

export interface TextBlock {
  id: string;
  type: 'text';
  html: string;
}

export interface InkBlock {
  id: string;
  type: 'ink';
  height: number;
  strokes: InkStroke[];
}

export interface ImageBlock {
  id: string;
  type: 'image';
  assetId: string;
  caption: string;
  /**
   * Display width in percent of the page width.
   */
  width: number;
}

export interface AudioBlock {
  id: string;
  type: 'audio';
  assetId: string;
  title: string;
  duration: number;
  markers: AudioMarker[];
}

export interface FileBlock {
  id: string;
  type: 'file';
  assetId: string;
  fileName: string;
  mimeType: string;
  size: number;
}

export interface NoteRefBlock {
  id: string;
  type: 'note-ref';
  noteLink: string;
}

// ---------------------------------------------------------------------------
// Canvas
// ---------------------------------------------------------------------------

/**
 * Card linking to another note. Stored with `noteLink` so the backend finds it
 * for backlinks; shown as a link item of the generic canvas.
 */
export interface CanvasNoteItem {
  id: string;
  type: 'note';
  noteLink: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export type CanvasBodyItem = CanvasTextItem | CanvasImageItem | CanvasNoteItem;

export interface CanvasBody {
  version: number;
  kind: 'canvas';
  viewport: CanvasViewport;
  items: CanvasBodyItem[];
  strokes: InkStroke[];
}

// ---------------------------------------------------------------------------
// Research
// ---------------------------------------------------------------------------

export type ResearchItemKind = 'link' | 'quote' | 'image' | 'file' | 'note';

export interface ResearchItem {
  id: string;
  kind: ResearchItemKind;
  title: string;
  url: string;
  /**
   * Quoted text or a free-form note, depending on the kind.
   */
  text: string;
  /**
   * Own thoughts about the source.
   */
  comment: string;
  /**
   * Author, publication, page… whatever is useful for citing.
   */
  citation: string;
  assetId: string | null;
  fileName: string | null;
  mimeType: string | null;
  /**
   * A note this item refers to, e.g. the PDF note created from an imported
   * PDF.
   */
  noteLink: string | null;
  tags: string[];
  created: string;
}

export interface ResearchBody {
  version: number;
  kind: 'research';
  /**
   * The question or topic being researched.
   */
  question: string;
  items: ResearchItem[];
}

// ---------------------------------------------------------------------------
// PDF
// ---------------------------------------------------------------------------

export interface PdfBookmark {
  page: number;
  label: string;
}

export interface PdfBody {
  version: number;
  kind: 'pdf';
  assetId: string;
  fileName: string;
  pageCount: number;
  /**
   * Annotations by page number (1-based).
   */
  pages: Record<number, PdfPageAnnotations>;
  bookmarks: PdfBookmark[];
  lastPage: number;
  /**
   * Length of the PDF's text when it was last indexed for search; avoids
   * re-sending it every time the note is opened.
   */
  indexedLength?: number;
}
