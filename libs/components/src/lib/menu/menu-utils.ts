import { ConnectedPosition } from '@angular/cdk/overlay';

/** Below the trigger, flipping above or to the end edge when space runs out. */
export const MENU_POSITIONS: ConnectedPosition[] = [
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
  {
    originX: 'end',
    originY: 'bottom',
    overlayX: 'end',
    overlayY: 'top',
    offsetY: 4,
  },
  {
    originX: 'end',
    originY: 'top',
    overlayX: 'end',
    overlayY: 'bottom',
    offsetY: -4,
  },
];

/**
 * Next to the parent item, aligned with its top edge. The offset compensates
 * for the panel's padding and border so the first items line up.
 */
export const SUBMENU_POSITIONS: ConnectedPosition[] = [
  {
    originX: 'end',
    originY: 'top',
    overlayX: 'start',
    overlayY: 'top',
    offsetX: 4,
    offsetY: -5,
  },
  {
    originX: 'start',
    originY: 'top',
    overlayX: 'end',
    overlayY: 'top',
    offsetX: -4,
    offsetY: -5,
  },
  {
    originX: 'end',
    originY: 'bottom',
    overlayX: 'start',
    overlayY: 'bottom',
    offsetX: 4,
    offsetY: 5,
  },
  {
    originX: 'start',
    originY: 'bottom',
    overlayX: 'end',
    overlayY: 'bottom',
    offsetX: -4,
    offsetY: 5,
  },
];

/** Tailwind classes of the menu parts. */
export const MENU_CLASSES = {
  panel:
    'vx-menu flex max-h-96 min-w-40 flex-col overflow-y-auto rounded-(--menu-radius) border bg-(--menu-background) p-(--menu-padding) text-(--menu-foreground) shadow-(--menu-shadow) outline-none',
  item: 'data-[active=true]:bg-(--menu-item-active-background) aria-expanded:bg-(--menu-item-active-background) flex cursor-pointer items-center gap-2 rounded-(--menu-item-radius) px-2 py-1.5 text-left text-sm outline-none select-none aria-disabled:pointer-events-none aria-disabled:opacity-50 data-[variant=destructive]:text-destructive [&_vx-icon]:shrink-0',
  separator: 'bg-border -mx-1 my-1 block h-px',
  label: 'text-muted-foreground block px-2 py-1.5 text-xs font-medium',
};
