import { InkStroke } from '../ink/ink-types';
import { CanvasDocument, CanvasTextItem } from './canvas-types';
import { canvasToSvg, wrapText } from './canvas-export';
import {
  canvasText,
  clampZoom,
  contentBounds,
  fitViewport,
  marqueeHits,
  normalizeRect,
  rectsIntersect,
  screenToWorld,
  worldToScreen,
  zoomAround,
} from './canvas-geometry';
import {
  bringToFront,
  duplicateIds,
  insertItems,
  moveSelection,
  removeIds,
  sendToBack,
} from './canvas-operations';

function text(id: string, x: number, y: number, value = id): CanvasTextItem {
  return {
    id,
    type: 'text',
    x,
    y,
    w: 100,
    h: 40,
    text: value,
    color: 'none',
    fontSize: 16,
  };
}

const STROKE: InkStroke = {
  id: 's1',
  pen: 'pen',
  color: '#000',
  width: 2,
  points: [300, 300, 0.5, 340, 320, 0.5],
};

function body(): CanvasDocument {
  return {
    viewport: { x: 0, y: 0, zoom: 1 },
    items: [text('a', 0, 0), text('b', 200, 100, 'second')],
    strokes: [STROKE],
  };
}

describe('canvas geometry', () => {
  it('should convert between screen and world', () => {
    const vp = { x: 100, y: 50, zoom: 2 };
    expect(screenToWorld(vp, 120, 70)).toEqual({ x: 10, y: 10 });
    expect(worldToScreen(vp, 10, 10)).toEqual({ x: 120, y: 70 });
  });

  it('should keep the point under the cursor when zooming', () => {
    const vp = { x: 30, y: -20, zoom: 1 };
    const before = screenToWorld(vp, 200, 150);
    const next = zoomAround(vp, 200, 150, 2.5);
    expect(next.zoom).toBe(2.5);
    const after = screenToWorld(next, 200, 150);
    expect(after.x).toBeCloseTo(before.x);
    expect(after.y).toBeCloseTo(before.y);
  });

  it('should clamp the zoom', () => {
    expect(clampZoom(0.01)).toBe(0.1);
    expect(clampZoom(10)).toBe(4);
    expect(zoomAround({ x: 0, y: 0, zoom: 1 }, 0, 0, 100).zoom).toBe(4);
  });

  it('should normalize and intersect rectangles', () => {
    expect(normalizeRect(10, 20, 0, 5)).toEqual({ x: 0, y: 5, w: 10, h: 15 });
    expect(
      rectsIntersect({ x: 0, y: 0, w: 10, h: 10 }, { x: 5, y: 5, w: 10, h: 10 })
    ).toBe(true);
    expect(
      rectsIntersect({ x: 0, y: 0, w: 10, h: 10 }, { x: 20, y: 0, w: 5, h: 5 })
    ).toBe(false);
  });

  it('should compute the content bounds of items and strokes', () => {
    const bounds = contentBounds(body());
    if (!bounds) {
      throw new Error('expected bounds');
    }
    expect(bounds.x).toBe(0);
    expect(bounds.y).toBe(0);
    expect(bounds.x + bounds.w).toBeGreaterThanOrEqual(340);
    expect(contentBounds({ ...body(), items: [], strokes: [] })).toBeNull();
  });

  it('should fit the content into the screen', () => {
    const vp = fitViewport({ x: 0, y: 0, w: 1000, h: 500 }, 600, 400, 50);
    expect(vp.zoom).toBeCloseTo(0.5);
    expect(vp.x).toBeCloseTo(50);
    expect(vp.y).toBeCloseTo(75);
    // never zooms in beyond 100% by default
    expect(fitViewport({ x: 0, y: 0, w: 10, h: 10 }, 600, 400).zoom).toBe(1);
  });

  it('should find items and strokes in a marquee', () => {
    expect(marqueeHits(body(), { x: -10, y: -10, w: 50, h: 50 })).toEqual([
      'a',
    ]);
    expect(
      marqueeHits(body(), { x: 250, y: 120, w: 100, h: 200 }).sort()
    ).toEqual(['b', 's1']);
  });

  it('should collect the text for search', () => {
    expect(canvasText(body())).toBe('a\nsecond');
  });
});

describe('canvas operations', () => {
  it('should move items and strokes', () => {
    const moved = moveSelection(body(), new Set(['a', 's1']), 10, -5);
    expect(moved.items[0]).toMatchObject({ x: 10, y: -5 });
    expect(moved.items[1]).toMatchObject({ x: 200, y: 100 });
    expect(moved.strokes[0].points.slice(0, 2)).toEqual([310, 295]);
  });

  it('should remove, duplicate and reorder', () => {
    expect(
      removeIds(body(), new Set(['b', 's1'])).items.map(i => i.id)
    ).toEqual(['a']);

    const copy = duplicateIds(body(), new Set(['a', 's1']));
    expect(copy.ids).toHaveLength(2);
    expect(copy.body.items).toHaveLength(3);
    expect(copy.body.items[2]).toMatchObject({ x: 24, y: 24, text: 'a' });
    expect(copy.body.strokes).toHaveLength(2);

    expect(bringToFront(body(), new Set(['a'])).items.map(i => i.id)).toEqual([
      'b',
      'a',
    ]);
    expect(sendToBack(body(), new Set(['b'])).items.map(i => i.id)).toEqual([
      'b',
      'a',
    ]);
    expect(sendToBack(body(), new Set(['s1'])).strokes.map(s => s.id)).toEqual(
      body().strokes.map(s => s.id)
    );
  });
});

describe('insertItems', () => {
  it('centers new items on the given point and cascades them', () => {
    const result = insertItems(
      { viewport: { x: 0, y: 0, zoom: 1 }, items: [], strokes: [] },
      [
        { type: 'link', ref: 'a', w: 200, h: 40 },
        { type: 'link', ref: 'b', w: 200, h: 40 },
      ],
      { x: 500, y: 300 }
    );

    expect(result.ids).toHaveLength(2);
    expect(result.body.items.map(i => i.id)).toEqual(result.ids);
    expect(result.body.items[0]).toMatchObject({ ref: 'a', x: 400, y: 280 });
    expect(result.body.items[1]).toMatchObject({ ref: 'b', x: 424, y: 304 });
  });
});

describe('canvas export', () => {
  it('should wrap text by words', () => {
    expect(wrapText('one two three four', 50, 10)).toEqual([
      'one two',
      'three',
      'four',
    ]);
    expect(wrapText('a\nb', 100, 10)).toEqual(['a', 'b']);
  });

  it('should render a standalone svg', async () => {
    const svg = await canvasToSvg({
      ...body(),
      items: [...body().items, text('c', 0, 200, '<b>&')],
    });
    expect(svg.startsWith('<svg')).toBe(true);
    expect(svg).toContain('&lt;b&gt;&amp;');
    expect(svg).toContain('<path');
  });
});
