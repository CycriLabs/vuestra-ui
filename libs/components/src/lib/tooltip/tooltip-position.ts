import {
  ConnectedPosition,
  ConnectionPositionPair,
} from '@angular/cdk/overlay';
import { TooltipSide } from './default-config.providers';
import { TooltipAlign } from './tooltip-content';

const OPPOSITE_SIDE: Record<TooltipSide, TooltipSide> = {
  top: 'bottom',
  right: 'left',
  bottom: 'top',
  left: 'right',
};

/**
 * Preferred side first (centered, then start/end aligned), then the opposite side.
 */
export function buildPositions(
  side: TooltipSide,
  offset: number
): ConnectedPosition[] {
  const aligns: TooltipAlign[] = ['center', 'start', 'end'];
  return [side, OPPOSITE_SIDE[side]].flatMap(s =>
    aligns.map(align => buildPosition(s, align, offset))
  );
}

/**
 * Resolves the side and alignment the overlay was actually placed at.
 */
export function parsePosition(pair: ConnectionPositionPair): {
  side: TooltipSide;
  align: TooltipAlign;
} {
  if (pair.originY === 'top' && pair.overlayY === 'bottom') {
    return { side: 'top', align: pair.originX };
  }
  if (pair.originY === 'bottom' && pair.overlayY === 'top') {
    return { side: 'bottom', align: pair.originX };
  }

  const align: TooltipAlign =
    pair.originY === 'top'
      ? 'start'
      : pair.originY === 'bottom'
        ? 'end'
        : 'center';
  return {
    side: pair.originX === 'start' ? 'left' : 'right',
    align,
  };
}

function buildPosition(
  side: TooltipSide,
  align: TooltipAlign,
  offset: number
): ConnectedPosition {
  if (side === 'top' || side === 'bottom') {
    return {
      originX: align,
      overlayX: align,
      originY: side === 'top' ? 'top' : 'bottom',
      overlayY: side === 'top' ? 'bottom' : 'top',
      offsetY: side === 'top' ? -offset : offset,
    };
  }

  const crossAxis =
    align === 'start' ? 'top' : align === 'end' ? 'bottom' : 'center';
  return {
    originX: side === 'left' ? 'start' : 'end',
    overlayX: side === 'left' ? 'end' : 'start',
    originY: crossAxis,
    overlayY: crossAxis,
    offsetX: side === 'left' ? -offset : offset,
  };
}
