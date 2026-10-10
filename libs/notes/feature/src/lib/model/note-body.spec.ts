import { canvasDocument, fromCanvasDocument } from './note-body';
import { CanvasBody } from './note-body-format';

const BODY: CanvasBody = {
  version: 1,
  kind: 'canvas',
  viewport: { x: 10, y: 20, zoom: 2 },
  items: [
    {
      id: 'text',
      type: 'text',
      text: 'Hello',
      color: 'yellow',
      fontSize: 16,
      x: 0,
      y: 0,
      w: 100,
      h: 40,
    },
    { id: 'card', type: 'note', noteLink: 'n1', x: 50, y: 60, w: 260, h: 80 },
  ],
  strokes: [],
};

describe('canvasDocument', () => {
  it('shows note cards as link items', () => {
    const document = canvasDocument(BODY);

    expect(document.viewport).toEqual(BODY.viewport);
    expect(document.items[0]).toBe(BODY.items[0]);
    expect(document.items[1]).toEqual({
      id: 'card',
      type: 'link',
      ref: 'n1',
      x: 50,
      y: 60,
      w: 260,
      h: 80,
    });
  });

  it('stores link items as note links again', () => {
    expect(fromCanvasDocument(canvasDocument(BODY))).toEqual(BODY);
  });
});
