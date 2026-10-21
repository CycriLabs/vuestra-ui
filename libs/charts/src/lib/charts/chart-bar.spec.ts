import {
  BarSegment,
  categoryTicks,
  categoryValues,
  stackBars,
  stackedExtent,
} from './chart-bar';
import { ChartCategory } from './chart-data';
import { linearScale } from './chart-scale';

const categories: ChartCategory[] = [
  { label: 'Jan' },
  { label: 'Feb' },
  { label: 'Mar', unavailable: true },
];

describe('categoryValues', () => {
  it('maps the points to their category and ignores unknown categories', () => {
    expect(
      categoryValues(
        [
          {
            data: [
              { x: 1, y: 2 },
              { x: 0, y: null },
              { x: 5, y: 3 },
              { x: 0.5, y: 4 },
            ],
          },
        ],
        3
      )
    ).toEqual([[null, 2, null]]);
  });
});

describe('stackedExtent', () => {
  it('sums positive and negative values separately', () => {
    expect(
      stackedExtent(
        [
          [1, -2, 100],
          [3, -4, 100],
        ],
        categories
      )
    ).toEqual({ min: -6, max: 4 });
  });
});

const r = (value: number) => Math.round(value * 1e6) / 1e6;
/** Rounds the pixel values, which are subject to floating point errors. */
const round = (bar: BarSegment): BarSegment => ({
  ...bar,
  x: r(bar.x),
  y: r(bar.y),
  width: r(bar.width),
  height: r(bar.height),
});

describe('stackBars', () => {
  // 1px per unit on both axes, y pointing down from 10
  const x = linearScale({ min: 0, max: 3 }, [0, 300]);
  const y = linearScale({ min: 0, max: 10 }, [10, 0]);

  it('stacks the series on top of each other', () => {
    const bars = stackBars(
      [
        [2, null, 1],
        [3, 1, 1],
      ],
      categories,
      x,
      y
    );
    expect(bars.map(round)).toEqual([
      { x: 15, width: 70, y: 8, height: 2, series: 0 },
      { x: 15, width: 70, y: 5, height: 3, series: 1 },
      { x: 115, width: 70, y: 9, height: 1, series: 1 },
    ]);
  });

  it('stacks negative values downwards from zero', () => {
    const yNegative = linearScale({ min: -10, max: 10 }, [20, 0]);
    const bars = stackBars([[2], [-3], [-1]], [{ label: 'Jan' }], x, yNegative);
    expect(bars.map(round).map(bar => [bar.y, bar.height])).toEqual([
      [8, 2],
      [10, 3],
      [13, 1],
    ]);
  });
});

describe('categoryTicks', () => {
  it('places the labels at the center of their category', () => {
    const x = linearScale({ min: 0, max: 3 }, [0, 300]);
    expect(categoryTicks(categories, x, 0).map(tick => tick.x)).toEqual([
      50, 150, 250,
    ]);
  });

  it('thins out the labels of narrow categories', () => {
    const x = linearScale({ min: 0, max: 3 }, [0, 60]);
    expect(categoryTicks(categories, x, 0).map(tick => tick.label)).toEqual([
      'Jan',
      'Mar',
    ]);
  });
});
