import {
  ChartCategory,
  ChartData,
  HoveredPoints,
  SeriesStyle,
} from './chart-data';
import { Domain, LinearScale, extent } from './chart-scale';

/** Share of a category's width left empty between neighbouring bars. */
const BAR_PADDING = 0.3;
/** Minimum distance between category labels in pixels. */
const MIN_LABEL_SPACING = 40;
/** Approximate width of a character of the unavailable label in pixels. */
const CHAR_WIDTH = 7;

/** One stacked part of a bar. Internal use only. */
export interface BarSegment {
  x: number;
  y: number;
  width: number;
  height: number;
  /** Index of the series the segment belongs to. */
  series: number;
}

/** Muted column shown instead of the bar of an unavailable category. */
export interface UnavailableBand {
  x: number;
  width: number;
  /** Center of the band, where the label is placed. */
  center: number;
  /** Whether the label is too wide for the band and is rotated. */
  rotate: boolean;
}

/**
 * Values of each series per category, `null` where a series has none. The
 * `x` value of a data point is the index of its category.
 */
export function categoryValues(
  data: ChartData[],
  count: number
): (number | null)[][] {
  return data.map(series => {
    const values = new Array<number | null>(count).fill(null);
    for (const point of series.data) {
      if (Number.isInteger(point.x) && point.x >= 0 && point.x < count) {
        values[point.x] = point.y;
      }
    }
    return values;
  });
}

/** Sums of the positive and negative values per category. */
function stackTotals(values: (number | null)[][], index: number) {
  let positive = 0;
  let negative = 0;
  for (const series of values) {
    const value = series[index];
    if (value !== null && value > 0) {
      positive += value;
    } else if (value !== null && value < 0) {
      negative += value;
    }
  }
  return { positive, negative };
}

/**
 * Range of the stacked values of all available categories. Positive values
 * stack upwards from zero, negative values downwards.
 */
export function stackedExtent(
  values: (number | null)[][],
  categories: ChartCategory[]
): Domain | null {
  return extent(
    categories.flatMap((category, index) => {
      if (category.unavailable) {
        return [];
      }
      const { positive, negative } = stackTotals(values, index);
      return [positive, negative];
    })
  );
}

/** Pixel range of the bar within its category. */
function barBounds(index: number, x: LinearScale) {
  const left = x.scale(index + BAR_PADDING / 2);
  return { x: left, width: x.scale(index + 1 - BAR_PADDING / 2) - left };
}

/** Stacked bar segments of all available categories, `null` values are skipped. */
export function stackBars(
  values: (number | null)[][],
  categories: ChartCategory[],
  x: LinearScale,
  y: LinearScale
): BarSegment[] {
  return categories.flatMap((category, index) => {
    if (category.unavailable) {
      return [];
    }
    const bounds = barBounds(index, x);
    let positive = 0;
    let negative = 0;
    return values.flatMap((series, seriesIndex) => {
      const value = series[index];
      if (value === null || value === 0 || !Number.isFinite(value)) {
        return [];
      }
      const start = value > 0 ? positive : negative;
      const end = start + value;
      if (value > 0) {
        positive = end;
      } else {
        negative = end;
      }
      const top = y.scale(Math.max(start, end));
      const bottom = y.scale(Math.min(start, end));
      return [{ ...bounds, y: top, height: bottom - top, series: seriesIndex }];
    });
  });
}

/** Muted columns of the unavailable categories. */
export function unavailableBands(
  categories: ChartCategory[],
  x: LinearScale,
  label: string
): UnavailableBand[] {
  return categories.flatMap((category, index) => {
    if (!category.unavailable) {
      return [];
    }
    const bounds = barBounds(index, x);
    return [
      {
        ...bounds,
        center: bounds.x + bounds.width / 2,
        rotate: label.length * CHAR_WIDTH > bounds.width,
      },
    ];
  });
}

/** Category labels at the center of their category, thinned out if narrow. */
export function categoryTicks(
  categories: ChartCategory[],
  x: LinearScale,
  y: number
) {
  const width = x.scale(1) - x.scale(0);
  const step = Math.max(1, Math.ceil(MIN_LABEL_SPACING / width));
  return categories.flatMap((category, index) =>
    index % step === 0
      ? [{ value: index, label: category.label, x: x.scale(index + 0.5), y }]
      : []
  );
}

/** Index of the category at the given pixel position. */
export function categoryAt(
  px: number,
  categories: ChartCategory[],
  x: LinearScale
): number | null {
  const index = Math.floor(x.invert(px));
  return index >= 0 && index < categories.length ? index : null;
}

/** Values of all series in the given category, for the tooltip. */
export function hoveredCategory(
  index: number,
  categories: ChartCategory[],
  values: (number | null)[][],
  {
    styles,
    data,
    x,
    y,
  }: {
    styles: SeriesStyle[];
    data: ChartData[];
    x: LinearScale;
    y: LinearScale;
  }
): HoveredPoints {
  const category = categories[index];
  return {
    x: index,
    category,
    points: category.unavailable
      ? []
      : values.flatMap((series, seriesIndex) => {
          const value = series[index];
          if (value === null) {
            return [];
          }
          return [
            {
              x: x.scale(index + 0.5),
              y: y.scale(value),
              origin: { x: index, y: value },
              color: styles[seriesIndex].color,
              label: styles[seriesIndex].label,
              series: data[seriesIndex],
            },
          ];
        }),
  };
}
