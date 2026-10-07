/**
 * Structured content of a note, serialized as JSON into `NoteDto.body`. The
 * backend treats it as opaque, except for note links (`"noteLink": "<id>"`)
 * which it extracts for backlinks.
 */
export type NoteBody = PageBody | CanvasBody | ResearchBody | PdfBody;

export const NOTE_BODY_VERSION = 1;

// ---------------------------------------------------------------------------
// Ink
// ---------------------------------------------------------------------------

export type InkPen = 'pen' | 'highlighter';

/**
 * A single handwritten stroke. Coordinates are in the unit space of the
 * surface the stroke lives on (CSS pixels of an ink block, world units of a
 * canvas, PDF points of a PDF page).
 */
export interface InkStroke {
  id: string;
  pen: InkPen;
  color: string;
  /**
   * Nominal width; the drawn width varies with pressure for `pen`.
   */
  width: number;
  /**
   * Flat list of `x, y, pressure` triplets. Pressure is 0..1.
   */
  points: number[];
}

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

export interface AudioMarker {
  /**
   * Seconds from the start of the recording.
   */
  time: number;
  label: string;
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

export interface CanvasViewport {
  x: number;
  y: number;
  zoom: number;
}

export interface CanvasBody {
  version: number;
  kind: 'canvas';
  viewport: CanvasViewport;
  items: CanvasItem[];
  strokes: InkStroke[];
}

interface CanvasItemBase {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export type CanvasItemColor =
  | 'none'
  | 'yellow'
  | 'green'
  | 'blue'
  | 'pink'
  | 'purple'
  | 'gray';

export interface CanvasTextItem extends CanvasItemBase {
  type: 'text';
  text: string;
  color: CanvasItemColor;
  fontSize: number;
}

export interface CanvasImageItem extends CanvasItemBase {
  type: 'image';
  assetId: string;
}

export interface CanvasNoteItem extends CanvasItemBase {
  type: 'note';
  noteLink: string;
}

export type CanvasItem = CanvasTextItem | CanvasImageItem | CanvasNoteItem;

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

/**
 * Rectangle `[x, y, width, height]` in PDF points (viewport at scale 1, origin
 * top left).
 */
export type PdfRect = [number, number, number, number];

export interface PdfHighlight {
  id: string;
  color: string;
  rects: PdfRect[];
  text: string;
  comment: string;
}

export interface PdfTextNote {
  id: string;
  x: number;
  y: number;
  w: number;
  text: string;
  color: string;
  fontSize: number;
}

export interface PdfPageAnnotations {
  strokes: InkStroke[];
  highlights: PdfHighlight[];
  texts: PdfTextNote[];
}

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
