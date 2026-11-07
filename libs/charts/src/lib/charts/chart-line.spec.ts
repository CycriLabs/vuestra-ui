import { lineSeries } from './chart-line';
import { LinearScale } from './chart-scale';

const identity: LinearScale = { scale: v => v, invert: v => v };
const style = { color: 'red', fill: 'red' };

describe('lineSeries', () => {
  it('connects the points and leaves out the area by default', () => {
    const series = lineSeries(
      {
        data: [
          { x: 0, y: 10 },
          { x: 5, y: 20 },
        ],
      },
      style,
      identity,
      identity,
      100
    );

    expect(series.path).toBe('M 0 10 L 5 20');
    expect(series.areaPath).toBeUndefined();
  });

  it('closes each segment down to the baseline for an area', () => {
    const series = lineSeries(
      {
        area: 0.08,
        data: [
          { x: 0, y: 10 },
          { x: 5, y: 20 },
          { x: 10, y: null },
          { x: 15, y: 30 },
        ],
      },
      style,
      identity,
      identity,
      100
    );

    expect(series.areaPath).toBe(
      'M 0 100 L 0 10 L 5 20 L 5 100 Z M 15 100 L 15 30 L 15 100 Z'
    );
    expect(series.areaOpacity).toBe(0.08);
  });
});
