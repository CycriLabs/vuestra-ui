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
 * activation.
 */
export interface CanvasLinkItem extends CanvasItemBase {
  type: 'link';
  ref: string;
}

export type CanvasItem = CanvasTextItem | CanvasImageItem | CanvasLinkItem;
