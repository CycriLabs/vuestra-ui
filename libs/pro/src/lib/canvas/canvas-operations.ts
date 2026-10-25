import { createId, round, translateStroke } from '../ink/ink-geometry';
import { CanvasDocument, CanvasItem, CanvasNewItem } from './canvas-types';

/** Moves the items and strokes with the given ids. */
export function moveSelection(
  body: CanvasDocument,
  ids: ReadonlySet<string>,
  dx: number,
  dy: number
): CanvasDocument {
  return {
    ...body,
    items: body.items.map(item =>
      ids.has(item.id)
        ? { ...item, x: round(item.x + dx), y: round(item.y + dy) }
        : item
    ),
    strokes: body.strokes.map(stroke =>
      ids.has(stroke.id) ? translateStroke(stroke, dx, dy) : stroke
    ),
  };
}

export function removeIds(
  body: CanvasDocument,
  ids: ReadonlySet<string>
): CanvasDocument {
  return {
    ...body,
    items: body.items.filter(item => !ids.has(item.id)),
    strokes: body.strokes.filter(stroke => !ids.has(stroke.id)),
  };
}

/** Copies the selection next to the original; returns the ids of the copies. */
export function duplicateIds(
  body: CanvasDocument,
  ids: ReadonlySet<string>,
  offset = 24
): { body: CanvasDocument; ids: string[] } {
  const copies: string[] = [];
  const items = body.items
    .filter(item => ids.has(item.id))
    .map(item => {
      const id = createId();
      copies.push(id);
      return { ...item, id, x: item.x + offset, y: item.y + offset };
    });
  const strokes = body.strokes
    .filter(stroke => ids.has(stroke.id))
    .map(stroke => {
      const id = createId();
      copies.push(id);
      return { ...translateStroke(stroke, offset, offset), id };
    });
  return {
    body: {
      ...body,
      items: [...body.items, ...items],
      strokes: [...body.strokes, ...strokes],
    },
    ids: copies,
  };
}

/** Moves the selected items (and strokes) to the end, i.e. on top. */
export function bringToFront(
  body: CanvasDocument,
  ids: ReadonlySet<string>
): CanvasDocument {
  return {
    ...body,
    items: [
      ...body.items.filter(item => !ids.has(item.id)),
      ...body.items.filter(item => ids.has(item.id)),
    ],
    strokes: [
      ...body.strokes.filter(stroke => !ids.has(stroke.id)),
      ...body.strokes.filter(stroke => ids.has(stroke.id)),
    ],
  };
}

/** Moves the selected items (and strokes) to the start, i.e. to the bottom. */
export function sendToBack(
  body: CanvasDocument,
  ids: ReadonlySet<string>
): CanvasDocument {
  return {
    ...body,
    items: [
      ...body.items.filter(item => ids.has(item.id)),
      ...body.items.filter(item => !ids.has(item.id)),
    ],
    strokes: [
      ...body.strokes.filter(stroke => ids.has(stroke.id)),
      ...body.strokes.filter(stroke => !ids.has(stroke.id)),
    ],
  };
}

export function updateItem(
  body: CanvasDocument,
  id: string,
  patch: Partial<CanvasItem>
): CanvasDocument {
  return {
    ...body,
    items: body.items.map(item =>
      item.id === id ? ({ ...item, ...patch } as CanvasItem) : item
    ),
  };
}

export function updateItems(
  body: CanvasDocument,
  ids: ReadonlySet<string>,
  update: (item: CanvasItem) => CanvasItem
): CanvasDocument {
  return {
    ...body,
    items: body.items.map(item => (ids.has(item.id) ? update(item) : item)),
  };
}

export function addItem(
  body: CanvasDocument,
  item: CanvasItem
): CanvasDocument {
  return { ...body, items: [...body.items, item] };
}

/**
 * Adds new items centered on `at`, each further one offset by `offset` so they
 * don't cover each other; returns the ids of the added items.
 */
export function insertItems(
  body: CanvasDocument,
  items: CanvasNewItem[],
  at: { x: number; y: number },
  offset = 24
): { body: CanvasDocument; ids: string[] } {
  const added = items.map(
    (item, i) =>
      ({
        ...item,
        id: createId(),
        x: Math.round(at.x - item.w / 2 + i * offset),
        y: Math.round(at.y - item.h / 2 + i * offset),
      }) as CanvasItem
  );
  return {
    body: { ...body, items: [...body.items, ...added] },
    ids: added.map(item => item.id),
  };
}
