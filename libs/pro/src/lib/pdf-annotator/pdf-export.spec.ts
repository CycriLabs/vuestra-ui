import { degrees, PDFDocument } from 'pdf-lib';
import { PdfPageAnnotations } from './pdf-types';
import {
  displayTransform,
  exportAnnotatedPdf,
  parseColor,
  pdfAnnotationText,
  toPdfPoint,
} from './pdf-export';

const ANNOTATIONS: PdfPageAnnotations = {
  strokes: [
    {
      id: 's',
      pen: 'pen',
      color: 'currentColor',
      width: 2,
      points: [10, 10, 0.5, 50, 50, 0.7, 90, 20, 0.5],
    },
    {
      id: 'h',
      pen: 'highlighter',
      color: '#facc15',
      width: 12,
      points: [10, 100, 0.5, 120, 100, 0.5],
    },
  ],
  highlights: [
    {
      id: 'x',
      color: '#4ade80',
      rects: [[20, 200, 100, 12]],
      text: 'Important finding',
      comment: 'Check the method',
    },
  ],
  texts: [
    {
      id: 't',
      x: 300,
      y: 300,
      w: 150,
      text: 'A sticky note with some longer text that wraps — and ünïcödé ✓',
      color: '#fef08a',
      fontSize: 11,
    },
  ],
};

async function createPdf(pages: number, rotation = 0): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  for (let i = 0; i < pages; i++) {
    doc.addPage([595, 842]).setRotation(degrees(rotation));
  }
  return doc.save();
}

describe('pdf export', () => {
  it('burns annotations into the PDF', async () => {
    const source = await createPdf(2);
    const original = await PDFDocument.load(source);

    const exported = await exportAnnotatedPdf(source, { 2: ANNOTATIONS });

    const result = await PDFDocument.load(exported);
    expect(result.getPageCount()).toBe(2);
    expect(exported.length).toBeGreaterThan(source.length);
    // the untouched page keeps its (empty) content
    expect(result.getPage(0).node.Contents()).toEqual(
      original.getPage(0).node.Contents()
    );
  });

  it('ignores annotations of pages that do not exist', async () => {
    const source = await createPdf(1);

    const exported = await exportAnnotatedPdf(source, { 5: ANNOTATIONS });

    expect((await PDFDocument.load(exported)).getPageCount()).toBe(1);
  });

  it('exports rotated pages', async () => {
    const source = await createPdf(1, 90);

    const exported = await exportAnnotatedPdf(source, { 1: ANNOTATIONS });

    expect((await PDFDocument.load(exported)).getPageCount()).toBe(1);
  });

  it('maps display coordinates for all rotations', async () => {
    const doc = await PDFDocument.create();
    const page = doc.addPage([200, 100]);

    page.setRotation(degrees(0));
    expect(toPdfPoint(displayTransform(page), 10, 20)).toEqual({
      x: 10,
      y: 80,
    });

    // displayed 100 wide and 200 high; top left is the PDF's bottom left
    page.setRotation(degrees(90));
    expect(toPdfPoint(displayTransform(page), 10, 20)).toEqual({
      x: 20,
      y: 10,
    });

    page.setRotation(degrees(180));
    expect(toPdfPoint(displayTransform(page), 10, 20)).toEqual({
      x: 190,
      y: 20,
    });

    page.setRotation(degrees(270));
    expect(toPdfPoint(displayTransform(page), 10, 20)).toEqual({
      x: 180,
      y: 90,
    });
  });

  it('parses colors', () => {
    expect(parseColor('#ff0000')).toEqual({
      type: 'RGB',
      red: 1,
      green: 0,
      blue: 0,
    });
    expect(parseColor('#0f0')).toEqual({
      type: 'RGB',
      red: 0,
      green: 1,
      blue: 0,
    });
    expect(parseColor('currentColor')).toEqual({
      type: 'RGB',
      red: 0,
      green: 0,
      blue: 0,
    });
  });

  it('collects the annotation text for search', () => {
    const text = pdfAnnotationText({
      3: { ...ANNOTATIONS, texts: [] },
      1: { strokes: [], highlights: [], texts: ANNOTATIONS.texts },
    });

    expect(text.split('\n')).toEqual([
      ANNOTATIONS.texts[0].text,
      'Important finding',
      'Check the method',
    ]);
  });
});
