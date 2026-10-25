import {
  degrees,
  PDFDocument,
  PDFFont,
  PDFPage,
  rgb,
  RGB,
  StandardFonts,
} from 'pdf-lib';
import { strokeOutline } from '../ink/ink-geometry';
import { PdfPageAnnotations, PdfRect, PdfTextNote } from './pdf-types';

const HIGHLIGHT_OPACITY = 0.35;
const HIGHLIGHTER_STROKE_OPACITY = 0.35;
const NOTE_PADDING = 6;

/**
 * Maps the page's display space (what pdf.js shows at scale 1: origin top
 * left, y down, rotation applied) onto PDF user space. Used as the origin and
 * rotation for pdf-lib's `drawSvgPath`, which itself applies
 * `translate(x, y) · rotate(θ) · scale(1, -1)`.
 */
export interface DisplayTransform {
  x: number;
  y: number;
  rotate: number;
}

export function displayTransform(page: PDFPage): DisplayTransform {
  const box = page.getCropBox();
  const xMin = box.x;
  const yMin = box.y;
  const xMax = box.x + box.width;
  const yMax = box.y + box.height;
  const rotation = (((page.getRotation().angle % 360) + 360) % 360) as
    | 0
    | 90
    | 180
    | 270;
  switch (rotation) {
    case 90:
      return { x: xMin, y: yMin, rotate: 90 };
    case 180:
      return { x: xMax, y: yMin, rotate: 180 };
    case 270:
      return { x: xMax, y: yMax, rotate: 270 };
    default:
      return { x: xMin, y: yMax, rotate: 0 };
  }
}

/** Display point → PDF user space point. */
export function toPdfPoint(
  t: DisplayTransform,
  u: number,
  v: number
): { x: number; y: number } {
  // rotate (u, -v) by θ counter-clockwise, then translate
  const rad = (t.rotate * Math.PI) / 180;
  const cos = Math.round(Math.cos(rad));
  const sin = Math.round(Math.sin(rad));
  return {
    x: t.x + u * cos + v * sin,
    y: t.y + u * sin - v * cos,
  };
}

/**
 * Burns the annotations into a copy of the PDF. Strokes and highlights are
 * vector paths, text notes are drawn as boxes with text. Highlight comments
 * are not exported as PDF annotations.
 */
export async function exportAnnotatedPdf(
  source: Uint8Array,
  pages: Record<number, PdfPageAnnotations>
): Promise<Uint8Array> {
  const doc = await PDFDocument.load(source, { ignoreEncryption: true });
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const pdfPages = doc.getPages();

  for (const [key, annotations] of Object.entries(pages)) {
    const page = pdfPages[Number(key) - 1];
    if (!page || !annotations) {
      continue;
    }
    const t = displayTransform(page);
    const options = { x: t.x, y: t.y, rotate: degrees(t.rotate) };

    for (const highlight of annotations.highlights) {
      for (const rect of highlight.rects) {
        page.drawSvgPath(rectPath(rect), {
          ...options,
          color: parseColor(highlight.color),
          opacity: HIGHLIGHT_OPACITY,
        });
      }
    }

    const strokes = [...annotations.strokes].sort(
      (a, b) =>
        Number(b.pen === 'highlighter') - Number(a.pen === 'highlighter')
    );
    for (const stroke of strokes) {
      const path = strokeOutline(stroke);
      if (!path) {
        continue;
      }
      page.drawSvgPath(path, {
        ...options,
        color: parseColor(stroke.color),
        opacity: stroke.pen === 'highlighter' ? HIGHLIGHTER_STROKE_OPACITY : 1,
      });
    }

    for (const note of annotations.texts) {
      drawTextNote(page, t, note, font);
    }
  }

  return doc.save();
}

function drawTextNote(
  page: PDFPage,
  t: DisplayTransform,
  note: PdfTextNote,
  font: PDFFont
) {
  const size = note.fontSize;
  const lines = wrapText(note.text, font, size, note.w - 2 * NOTE_PADDING);
  const lineHeight = size * 1.25;
  const height = lines.length * lineHeight + 2 * NOTE_PADDING;

  page.drawSvgPath(rectPath([note.x, note.y, note.w, height]), {
    x: t.x,
    y: t.y,
    rotate: degrees(t.rotate),
    color: parseColor(note.color),
    opacity: 0.9,
    borderColor: rgb(0.55, 0.45, 0.1),
    borderWidth: 0.5,
  });

  lines.forEach((line, index) => {
    const baseline = note.y + NOTE_PADDING + size + index * lineHeight;
    const point = toPdfPoint(t, note.x + NOTE_PADDING, baseline - size * 0.2);
    page.drawText(line, {
      x: point.x,
      y: point.y,
      size,
      font,
      color: rgb(0.1, 0.1, 0.1),
      rotate: degrees(t.rotate),
    });
  });
}

export function wrapText(
  text: string,
  font: PDFFont,
  size: number,
  maxWidth: number
): string[] {
  const lines: string[] = [];
  for (const paragraph of sanitize(text, font).split('\n')) {
    let line = '';
    for (const word of paragraph.split(/\s+/)) {
      const candidate = line ? `${line} ${word}` : word;
      if (line && font.widthOfTextAtSize(candidate, size) > maxWidth) {
        lines.push(line);
        line = word;
      } else {
        line = candidate;
      }
    }
    lines.push(line);
  }
  return lines;
}

/** Standard fonts only support WinAnsi; replace what can't be encoded. */
function sanitize(text: string, font: PDFFont): string {
  const supported = new Set(font.getCharacterSet());
  return Array.from(text)
    .map(char =>
      char === '\n' || supported.has(char.codePointAt(0) ?? 0) ? char : '?'
    )
    .join('');
}

function rectPath([x, y, w, h]: PdfRect): string {
  return `M${x} ${y} L${x + w} ${y} L${x + w} ${y + h} L${x} ${y + h} Z`;
}

/**
 * Parses `#rgb`/`#rrggbb` colors; `currentColor` and unknown values become
 * black.
 */
export function parseColor(color: string): RGB {
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(color.trim())?.[1];
  if (!hex) {
    return rgb(0, 0, 0);
  }
  const full =
    hex.length === 3
      ? hex
          .split('')
          .map(c => c + c)
          .join('')
      : hex;
  const value = parseInt(full, 16);
  return rgb(
    ((value >> 16) & 255) / 255,
    ((value >> 8) & 255) / 255,
    (value & 255) / 255
  );
}

/**
 * Text of all annotations (highlighted text, comments and text notes) for
 * search indexing, ordered by page.
 */
export function pdfAnnotationText(
  pages: Record<number, PdfPageAnnotations>
): string {
  return Object.keys(pages)
    .map(Number)
    .sort((a, b) => a - b)
    .flatMap(page => {
      const annotations = pages[page];
      return [
        ...annotations.highlights.flatMap(h => [h.text, h.comment]),
        ...annotations.texts.map(t => t.text),
      ];
    })
    .map(text => text.trim())
    .filter(Boolean)
    .join('\n');
}
