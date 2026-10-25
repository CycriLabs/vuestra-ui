import { InkStroke } from '../ink/ink-types';

export interface CanvasViewport {
  x: number;
  y: number;
  zoom: number;
}

/**
 * Content of an infinite canvas: freely placed items and handwriting.
 */
export interface CanvasDocument {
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

/**
 * A card referencing something outside the canvas, e.g. another document. The
 * canvas shows the title resolved by its host and emits `openLink` on
 * activation. Hosts add link cards with `VpInfiniteCanvas.insert`, e.g.
 * after the user picked the target in a dialog.
 */
export interface CanvasLinkItem extends CanvasItemBase {
  type: 'link';
  ref: string;
}

export type CanvasItem = CanvasTextItem | CanvasImageItem | CanvasLinkItem;

type WithoutPlacement<T> = T extends CanvasItem
  ? Omit<T, 'id' | 'x' | 'y'>
  : never;

/**
 * An item for `VpInfiniteCanvas.insert`: the canvas assigns the id and places it
 * at the visible center.
 */
export type CanvasNewItem = WithoutPlacement<CanvasItem>;
