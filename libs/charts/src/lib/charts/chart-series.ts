import { ChartData, SeriesStyle } from './chart-data';

const colors = [
  '#2196F3',
  '#4CAF50',
  '#FF9800',
  '#F44336',
  '#9C27B0',
  '#00BCD4',
  '#8BC34A',
  '#FFC107',
  '#E91E63',
  '#3F51B5',
];
export function getDefaultColor(index: number): string {
  return colors[index % colors.length];
}

/**
 * Resolves the color and fill of each series. Hatched series reference a
 * pattern with an id starting with the given prefix.
 */
export function seriesStyles(
  data: ChartData[],
  idPrefix: string
): SeriesStyle[] {
  return data.map((series, index) => {
    const color = series.color || getDefaultColor(index);
    const patternId =
      series.fill === 'hatched' ? `${idPrefix}-hatch-${index}` : undefined;
    return {
      color,
      label: series.label,
      fill: patternId ? `url(#${patternId})` : color,
      patternId,
    };
  });
}
