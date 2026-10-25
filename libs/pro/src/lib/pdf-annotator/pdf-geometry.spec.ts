import { PdfHighlight, PdfPageAnnotations, PdfTextNote } from './pdf-types';
import {
  clientRectsToPdfRects,
  emptyPageAnnotations,
  findInPages,
  hasAnnotations,
  highlightAt,
  mergeRects,
  PAGE_GAP,
  PAGE_PADDING,
  pageIndexAt,
  pageTops,
  textNoteAt,
  withPage,
} from './pdf-geometry';

const PAGE = { left: 100, top: 50, width: 600, height: 800 };

function highlight(id: string, rects: PdfHighlight['rects']): PdfHighlight {
  return { id, color: '#ff0', rects, text: '', comment: '' };
}

describe('pdf geometry', () => {
  describe('clientRectsToPdfRects', () => {
    it('converts client rects into page relative PDF points', () => {
      const rects = clientRectsToPdfRects(
        [{ left: 120, top: 70, width: 40, height: 20 }],
        PAGE,
        2
      );

      expect(rects).toEqual([[10, 10, 20, 10]]);
    });

    it('drops empty rects and rects outside the page', () => {
      const rects = clientRectsToPdfRects(
        [
          { left: 120, top: 70, width: 0, height: 20 },
          { left: 900, top: 70, width: 40, height: 20 },
        ],
        PAGE,
        1
      );

      expect(rects).toEqual([]);
    });

    it('merges adjacent rects of one line', () => {
      const rects = clientRectsToPdfRects(
        [
          { left: 110, top: 60, width: 50, height: 12 },
          { left: 161, top: 61, width: 30, height: 11 },
          { left: 110, top: 80, width: 70, height: 12 },
        ],
        PAGE,
        1
      );

      expect(rects).toEqual([
        [10, 10, 81, 12],
        [10, 30, 70, 12],
      ]);
    });
  });

  describe('mergeRects', () => {
    it('keeps distant rects on the same line apart', () => {
      expect(
        mergeRects([
          [0, 0, 10, 10],
          [50, 0, 10, 10],
        ])
      ).toEqual([
        [0, 0, 10, 10],
        [50, 0, 10, 10],
      ]);
    });
  });

  describe('withPage', () => {
    it('replaces one page and keeps the others', () => {
      const other: PdfPageAnnotations = {
        ...emptyPageAnnotations(),
        highlights: [highlight('a', [[0, 0, 1, 1]])],
      };
      const pages = { 1: other };
      const updated: PdfPageAnnotations = {
        ...emptyPageAnnotations(),
        highlights: [highlight('b', [[0, 0, 1, 1]])],
      };

      const result = withPage(pages, 2, updated);

      expect(result).not.toBe(pages);
      expect(result[1]).toBe(other);
      expect(result[2]).toBe(updated);
    });

    it('removes pages without annotations', () => {
      const pages = {
        1: { ...emptyPageAnnotations(), highlights: [highlight('a', [])] },
      };

      expect(withPage(pages, 1, emptyPageAnnotations())).toEqual({});
    });
  });

  it('detects annotations', () => {
    expect(hasAnnotations(undefined)).toBe(false);
    expect(hasAnnotations(emptyPageAnnotations())).toBe(false);
  });

  it('finds the topmost highlight at a point', () => {
    const first = highlight('first', [[0, 0, 100, 10]]);
    const second = highlight('second', [[50, 0, 100, 10]]);

    expect(highlightAt([first, second], 60, 5)?.id).toBe('second');
    expect(highlightAt([first, second], 10, 5)?.id).toBe('first');
    expect(highlightAt([first, second], 10, 50)).toBeUndefined();
  });

  it('finds text notes at a point', () => {
    const note: PdfTextNote = {
      id: 'n',
      x: 10,
      y: 10,
      w: 100,
      text: 'Hello',
      color: '#ff0',
      fontSize: 10,
    };

    expect(textNoteAt([note], 20, 20)).toBe(note);
    expect(textNoteAt([note], 300, 20)).toBeUndefined();
  });

  it('counts matches per page case-insensitively', () => {
    expect(findInPages(['Foo bar foo', 'nothing', 'FOO'], 'foo')).toEqual([
      { page: 1, count: 2 },
      { page: 3, count: 1 },
    ]);
    expect(findInPages(['foo'], '  ')).toEqual([]);
  });

  it('lays out pages vertically', () => {
    const tops = pageTops(
      [
        [100, 200],
        [100, 300],
        [100, 100],
      ],
      2
    );

    expect(tops).toEqual([
      PAGE_PADDING,
      PAGE_PADDING + 400 + PAGE_GAP,
      PAGE_PADDING + 400 + 600 + 2 * PAGE_GAP,
    ]);
    expect(pageIndexAt(tops, 0)).toBe(0);
    expect(pageIndexAt(tops, tops[1] + 1)).toBe(1);
    expect(pageIndexAt(tops, 1e6)).toBe(2);
  });
});
