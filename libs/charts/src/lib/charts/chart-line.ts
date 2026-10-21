import {
  ChartData,
  hasValue,
  HoveredPoints,
  ScaledDataPoint,
  ScaledSeries,
  SeriesStyle,
} from './chart-data';
import { Domain, LinearScale } from './chart-scale';

/** Scales the points of a series and connects them, skipping `null` values. */
export function lineSeries(
  series: ChartData,
  style: SeriesStyle,
  x: LinearScale,
  y: LinearScale
): ScaledSeries {
  const points: ScaledDataPoint[] = [];
  let path = '';
  let gap = true;
  for (const point of series.data) {
    if (!hasValue(point)) {
      gap = true;
      continue;
    }
    const scaled = { x: x.scale(point.x), y: y.scale(point.y), origin: point };
    path += `${path ? ' ' : ''}${gap ? 'M' : 'L'} ${scaled.x} ${scaled.y}`;
    gap = false;
    points.push(scaled);
  }
  return { color: style.color, label: style.label, points, path };
}

/**
 * Points of all series at the x value closest to the given pixel position,
 * within the visible domain.
 */
export function hoveredLine(
  px: number,
  data: ChartData[],
  series: ScaledSeries[],
  domain: Domain
): HoveredPoints | null {
  let closest: ScaledDataPoint | null = null;
  let minDistance = Infinity;
  for (const point of series.flatMap(line => line.points)) {
    const distance = Math.abs(point.x - px);
    const { x } = point.origin;
    if (x >= domain.min && x <= domain.max && distance < minDistance) {
      minDistance = distance;
      closest = point;
    }
  }
  if (!closest) {
    return null;
  }

  const x = closest.origin.x;
  return {
    x,
    points: series.flatMap(({ color, label, points }, index) =>
      points
        .filter(point => point.origin.x === x)
        .map(point => ({
          ...point,
          color,
          label,
          series: data[index],
        }))
    ),
  };
}
