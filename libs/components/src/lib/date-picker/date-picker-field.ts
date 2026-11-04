import { Direction, Directionality } from '@angular/cdk/bidi';
import { ConnectedPosition } from '@angular/cdk/overlay';
import {
  ElementRef,
  EventEmitter,
  inject,
  Injectable,
  OnDestroy,
  Provider,
  signal,
} from '@angular/core';
import { CONTROL_HEIGHTS, cva, VariantProps } from '../core';

/** The box around the text fields and the toggle, styled like `vx-input`. */
export const datePickerFieldVariants = cva(
  'vx-input data-invalid:border-destructive data-invalid:ring-destructive/20 dark:data-invalid:ring-destructive/40 flex w-full min-w-0 items-center gap-1 rounded-(--input-radius) border border-(--input-border) bg-(--input-background) text-base shadow-(--input-shadow) transition-[color,box-shadow] focus-within:border-(--input-focus-border) focus-within:ring-[3px] focus-within:ring-(--input-focus-ring) data-disabled:cursor-not-allowed data-disabled:opacity-50 md:text-sm',
  {
    variants: {
      size: {
        sm: `${CONTROL_HEIGHTS.sm} ps-2.5 pe-1`,
        default: `${CONTROL_HEIGHTS.default} ps-3 pe-1`,
        lg: `${CONTROL_HEIGHTS.lg} ps-4 pe-1.5`,
      },
    },
    defaultVariants: {
      size: 'default',
    },
  }
);

export type DatePickerFieldVariants = VariantProps<
  typeof datePickerFieldVariants
>;

/** The text field inside the box. */
export const DATE_PICKER_INPUT_CLASS =
  'placeholder:text-muted-foreground h-full w-full min-w-0 bg-transparent outline-none disabled:cursor-not-allowed';

/** The popup, like the one of `vx-select`. */
export const DATE_PICKER_POPUP_CLASS =
  'vx-date-picker flex w-72 flex-col gap-3 rounded-(--date-picker-radius) border bg-(--date-picker-background) p-(--date-picker-padding) text-(--date-picker-foreground) shadow-(--date-picker-shadow)';

const BELOW = { originY: 'bottom', overlayY: 'top', offsetY: 4 } as const;
const ABOVE = { originY: 'top', overlayY: 'bottom', offsetY: -4 } as const;
const START = { originX: 'start', overlayX: 'start' } as const;
const END = { originX: 'end', overlayX: 'end' } as const;

/**
 * Open below the field, or above when there is not enough space below. The
 * popup is wider than most fields, so it aligns with their end instead of
 * their start when it would leave the viewport, e.g. near the right edge.
 */
export const DATE_PICKER_POSITIONS: ConnectedPosition[] = [
  { ...START, ...BELOW },
  { ...END, ...BELOW },
  { ...START, ...ABOVE },
  { ...END, ...ABOVE },
];

/**
 * The direction of the element from the closest `dir` attribute. Read when
 * needed, since the app switches it at runtime on the root element.
 */
export function textDirection(element: Element): Direction {
  return element.closest('[dir]')?.getAttribute('dir') === 'rtl'
    ? 'rtl'
    : 'ltr';
}

/**
 * The direction of the host element for the popup, which the overlay otherwise
 * takes from the direction of the document when the app started.
 */
@Injectable()
class HostDirectionality implements Directionality, OnDestroy {
  private readonly element: Element = inject(ElementRef).nativeElement;
  readonly change = new EventEmitter<Direction>();
  readonly valueSignal = signal<Direction>(textDirection(this.element));

  get value(): Direction {
    return textDirection(this.element);
  }

  ngOnDestroy() {
    this.change.complete();
  }
}

/** Opens the popup of the component in the direction of its host element. */
export function provideHostDirectionality(): Provider {
  return { provide: Directionality, useClass: HostDirectionality };
}
