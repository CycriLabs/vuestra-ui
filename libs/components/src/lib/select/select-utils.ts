import { ConnectedPosition, OverlayRef } from '@angular/cdk/overlay';
import { CONTROL_MIN_HEIGHTS, cva, VariantProps } from '../core';

export interface SelectScrollToEndEvent {
  itemSize: number;
  searchValue: string;
}

export type SelectCompareFn = (a: unknown, b: unknown) => boolean;

/** Open below the trigger, or above when there is not enough space below. */
export const POPUP_POSITIONS: ConnectedPosition[] = [
  {
    originX: 'start',
    originY: 'bottom',
    overlayX: 'start',
    overlayY: 'top',
    offsetY: 4,
  },
  {
    originX: 'start',
    originY: 'top',
    overlayX: 'start',
    overlayY: 'bottom',
    offsetY: -4,
  },
];

/** Distance in px from the bottom of the list at which `scrollToEnd` fires. */
export const SCROLL_END_THRESHOLD = 32;

export const selectTriggerVariants = cva(
  'border-input focus-visible:border-ring focus-visible:ring-ring/50 aria-expanded:border-ring aria-expanded:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 bg-background dark:bg-input/30 flex w-full min-w-0 cursor-pointer items-center gap-2 rounded-md border py-1 text-base shadow-xs transition-[color,box-shadow] outline-none select-none focus-visible:ring-[3px] aria-disabled:cursor-not-allowed aria-disabled:opacity-50 aria-expanded:ring-[3px] md:text-sm',
  {
    variants: {
      size: {
        sm: `${CONTROL_MIN_HEIGHTS.sm} px-2.5`,
        default: `${CONTROL_MIN_HEIGHTS.default} px-3`,
        lg: `${CONTROL_MIN_HEIGHTS.lg} px-4`,
      },
    },
    defaultVariants: {
      size: 'default',
    },
  }
);

export type SelectVariants = VariantProps<typeof selectTriggerVariants>;

/**
 * Default equality used to match values against items. Objects that carry an
 * `id` are compared by id, which keeps selections stable when items are
 * re-fetched (e.g. by `vx-collection-select`).
 */
export const defaultSelectCompare: SelectCompareFn = (a, b) => {
  if (a === b) {
    return true;
  }
  if (isObject(a) && isObject(b) && 'id' in a && 'id' in b) {
    return a['id'] === b['id'];
  }
  return false;
};

export function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function readProperty(item: unknown, key: string): unknown {
  return key && isObject(item) ? item[key] : item;
}

/** Tailwind classes of the popup parts. */
export const SELECT_CLASSES = {
  popup:
    'bg-background text-foreground flex w-full flex-col overflow-hidden rounded-md border shadow-md',
  listbox: 'max-h-72 overflow-y-auto p-1 outline-none',
  option:
    'data-[active=true]:bg-muted flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none aria-disabled:pointer-events-none aria-disabled:opacity-50',
};

/**
 * Re-positions the overlay whenever its pane grows, so it can flip above the
 * trigger once the content is known. Shrinking is ignored to avoid jumping
 * back and forth while the user filters. Returns a cleanup function.
 */
export function repositionOnGrowth(overlayRef: OverlayRef): () => void {
  if (typeof ResizeObserver === 'undefined') {
    return () => undefined;
  }
  let height = 0;
  const observer = new ResizeObserver(([entry]) => {
    if (entry.contentRect.height > height) {
      overlayRef.updatePosition();
    }
    height = entry.contentRect.height;
  });
  observer.observe(overlayRef.overlayElement);
  return () => observer.disconnect();
}
