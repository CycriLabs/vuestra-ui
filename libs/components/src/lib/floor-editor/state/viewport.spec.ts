import { fitViewport, MAX_ZOOM, MIN_ZOOM, zoomAround } from './viewport';

describe('zoomAround', () => {
  it('keeps the plan point under the anchor in place', () => {
    const v = { x: 10, y: 20, zoom: 1 };
    const next = zoomAround(v, 2, 110, 70);
    // Plan point under (110, 70) before: (100, 50); after: same screen spot.
    expect(next).toEqual({ x: -90, y: -30, zoom: 2 });
    expect(100 * next.zoom + next.x).toBe(110);
    expect(50 * next.zoom + next.y).toBe(70);
  });

  it('clamps the zoom', () => {
    const v = { x: 0, y: 0, zoom: 1 };
    expect(zoomAround(v, 100, 0, 0).zoom).toBe(MAX_ZOOM);
    expect(zoomAround(v, 0, 0, 0).zoom).toBe(MIN_ZOOM);
  });
});

describe('fitViewport', () => {
  it('scales down to fit and centers the plan', () => {
    // 1000×600 plan into 548×448 with 24px padding → limited by width: 0.5.
    expect(fitViewport(1000, 600, 548, 448)).toEqual({
      x: 24,
      y: 74,
      zoom: 0.5,
    });
  });

  it('never zooms above 100%', () => {
    const v = fitViewport(200, 100, 1000, 1000);
    expect(v.zoom).toBe(1);
    expect(v).toMatchObject({ x: 400, y: 450 });
  });
});
