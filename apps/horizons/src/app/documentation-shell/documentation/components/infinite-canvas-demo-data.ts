import { CanvasDocument } from '@eam-js/components/canvas';
import { createId } from '@eam-js/components/ink';

export const LINKS: Record<string, string> = {
  'docs:ink': 'Ink components',
  'docs:pdf-annotator': 'PDF Annotator',
  'docs:audio': 'Audio components',
};

export function demoDocument(): CanvasDocument {
  return {
    viewport: { x: 40, y: 40, zoom: 1 },
    items: [
      {
        id: createId(),
        type: 'text',
        x: 0,
        y: 0,
        w: 220,
        h: 90,
        text: 'Double-click empty space to add a card.',
        color: 'yellow',
        fontSize: 16,
      },
      {
        id: createId(),
        type: 'text',
        x: 260,
        y: 30,
        w: 200,
        h: 70,
        text: 'Drag, resize, color and group cards.',
        color: 'blue',
        fontSize: 16,
      },
      {
        id: createId(),
        type: 'link',
        x: 0,
        y: 140,
        w: 220,
        h: 56,
        ref: 'docs:ink',
      },
      {
        id: createId(),
        type: 'link',
        x: 260,
        y: 140,
        w: 220,
        h: 56,
        ref: 'docs:pdf-annotator',
      },
    ],
    strokes: [],
  };
}

export function imageSize(
  url: string
): Promise<{ width: number; height: number }> {
  return new Promise(resolve => {
    const image = new Image();
    image.onload = () =>
      resolve({ width: image.naturalWidth, height: image.naturalHeight });
    image.onerror = () => resolve({ width: 240, height: 160 });
    image.src = url;
  });
}
