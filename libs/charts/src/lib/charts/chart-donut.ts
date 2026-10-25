import { ValuedDataPoint } from './chart-data';

interface Bounds {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** Center and radii of the donut ring, centered in the given bounds. */
export function donutRing(bounds: Bounds) {
  const outerRadius = Math.min(bounds.width, bounds.height) / 2;
  return {
    centerX: bounds.left + bounds.width / 2,
    centerY: bounds.top + bounds.height / 2,
    outerRadius,
    innerRadius: outerRadius * 0.8, // Creates the donut hole
  };
}

/** SVG path of the full donut ring, e.g. as a track behind empty donuts. */
export function donutRingPath(bounds: Bounds): string {
  const { centerX, centerY, outerRadius, innerRadius } = donutRing(bounds);
  return donutSegmentPath(
    centerX,
    centerY,
    outerRadius,
    innerRadius,
    0,
    2 * Math.PI
  );
}

/** One donut segment per value, centered in the given bounds. */
export function donutSegments(
  values: ValuedDataPoint[],
  bounds: Bounds,
  defaultColor: (index: number) => string
) {
  const total = values.reduce((sum, value) => sum + value.y, 0);
  if (total === 0) {
    return [];
  }

  const { centerX, centerY, outerRadius, innerRadius } = donutRing(bounds);

  let currentAngle = 0;
  return values.map((value, index) => {
    const percentage = value.y / total;
    const startAngle = currentAngle;
    const endAngle = currentAngle + percentage * 2 * Math.PI;
    currentAngle = endAngle;

    return {
      pathData: donutSegmentPath(
        centerX,
        centerY,
        outerRadius,
        innerRadius,
        startAngle,
        endAngle
      ),
      color: value.color || defaultColor(index),
      value,
      percentage: percentage * 100,
    };
  });
}

/** SVG path of a donut segment between two angles, clockwise from the top. */
function donutSegmentPath(
  centerX: number,
  centerY: number,
  outerRadius: number,
  innerRadius: number,
  startAngle: number,
  endAngle: number
): string {
  // Handle full or near-full circle (single segment case)
  if (endAngle - startAngle >= 2 * Math.PI - 0.001) {
    // For a full circle, create two semicircle arcs to avoid SVG arc limitations
    return [
      `M ${centerX} ${centerY - outerRadius}`, // Move to top of outer circle
      `A ${outerRadius} ${outerRadius} 0 0 1 ${centerX} ${centerY + outerRadius}`, // First semicircle
      `A ${outerRadius} ${outerRadius} 0 0 1 ${centerX} ${centerY - outerRadius}`, // Second semicircle
      `M ${centerX} ${centerY - innerRadius}`, // Move to top of inner circle
      `A ${innerRadius} ${innerRadius} 0 0 0 ${centerX} ${centerY + innerRadius}`, // First inner semicircle (reverse)
      `A ${innerRadius} ${innerRadius} 0 0 0 ${centerX} ${centerY - innerRadius}`, // Second inner semicircle (reverse)
      'Z', // Close path
    ].join(' ');
  }

  // Calculate arc path for partial segments
  const startAngleRadians = startAngle - Math.PI / 2; // Start from top
  const endAngleRadians = endAngle - Math.PI / 2;

  const x1 = centerX + outerRadius * Math.cos(startAngleRadians);
  const y1 = centerY + outerRadius * Math.sin(startAngleRadians);
  const x2 = centerX + outerRadius * Math.cos(endAngleRadians);
  const y2 = centerY + outerRadius * Math.sin(endAngleRadians);

  const x3 = centerX + innerRadius * Math.cos(endAngleRadians);
  const y3 = centerY + innerRadius * Math.sin(endAngleRadians);
  const x4 = centerX + innerRadius * Math.cos(startAngleRadians);
  const y4 = centerY + innerRadius * Math.sin(startAngleRadians);

  const largeArcFlag = endAngle - startAngle > Math.PI ? 1 : 0;

  return [
    `M ${x1} ${y1}`, // Move to start of outer arc
    `A ${outerRadius} ${outerRadius} 0 ${largeArcFlag} 1 ${x2} ${y2}`, // Outer arc
    `L ${x3} ${y3}`, // Line to start of inner arc
    `A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 0 ${x4} ${y4}`, // Inner arc (reverse direction)
    'Z', // Close path
  ].join(' ');
}
