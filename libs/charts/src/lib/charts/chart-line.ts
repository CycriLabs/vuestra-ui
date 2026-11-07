import {
  ChartData,
  hasValue,
  HoveredPoints,
  ScaledDataPoint,
  ScaledSeries,
  SeriesStyle,
} from './chart-data';
import { Domain, LinearScale } from './chart-scale';

/**
 * Scales the points of a series and connects them, skipping `null` values.
 * With an area, each connected segment is also closed down to the baseline,
 * the bottom of the plot.
 */
export function lineSeries(
  series: ChartData,
  style: SeriesStyle,
  x: LinearScale,
  y: LinearScale,
  baseline = 0
): ScaledSeries {
  const points: ScaledDataPoint[] = [];
  const segments: ScaledDataPoint[][] = [];
  let path = '';
  let gap = true;
  for (const point of series.data) {
    if (!hasValue(point)) {
      gap = true;
      continue;
    }
    const scaled = { x: x.scale(point.x), y: y.scale(point.y), origin: point };
    path += `${path ? ' ' : ''}${gap ? 'M' : 'L'} ${scaled.x} ${scaled.y}`;
    if (gap) {
      segments.push([]);
    }
    segments[segments.length - 1].push(scaled);
    gap = false;
    points.push(scaled);
  }
  const result: ScaledSeries = {
    color: style.color,
    label: style.label,
    points,
    path,
  };
  if (series.area) {
    result.areaPath = segments
      .map(segment => {
        const first = segment[0];
        const last = segment[segment.length - 1];
        const line = segment.map(p => `L ${p.x} ${p.y}`).join(' ');
        return `M ${first.x} ${baseline} ${line} L ${last.x} ${baseline} Z`;
      })
      .join(' ');
    result.areaOpacity = series.area;
  }
  return result;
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
