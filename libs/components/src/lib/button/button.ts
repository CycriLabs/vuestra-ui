import {
  booleanAttribute,
  computed,
  Directive,
  ElementRef,
  HOST_TAG_NAME,
  inject,
  input,
  model,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter, fromEvent } from 'rxjs';
import { cva, VariantProps } from '../core';
import { injectButtonConfig } from './default-config.providers';

export const buttonVariants = cva(
  'cursor-pointer rounded-md disabled:pointer-events-none disabled:opacity-50 disabled:select-none inline-flex shrink-0 items-center justify-center gap-2 text-sm font-medium',
  {
    variants: {
      variant: {
        default:
          'bg-primary text-on-primary hover:bg-primary/90 active:bg-primary/80 active:shadow-inner',
        secondary:
          'bg-secondary text-on-secondary hover:bg-secondary/80 active:bg-secondary/70 active:shadow-inner',
        destructive:
          'bg-error text-on-error hover:bg-error/90 active:bg-error/80 active:shadow-inner',
        outline:
          'bg-background hover:bg-secondary hover:text-on-secondary dark:bg-input/30 dark:border-input dark:hover:bg-input/50 border shadow-xs active:bg-secondary/50 dark:active:bg-input/60 active:shadow-inner',
        none: 'hover:bg-secondary/80',
        link: 'text-primary underline-offset-4 hover:underline active:text-primary/80',
      },
      size: {
        default: 'h-9 px-4',
        sm: 'h-8 px-3',
        lg: 'h-10 px-6',
        'icon-xs': 'size-7',
        'icon-s': 'size-8',
        icon: 'size-9',
        'icon-l': 'size-10',
        'icon-xl': 'size-11',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export type ButtonVariants = VariantProps<typeof buttonVariants>;

@Directive({
  selector:
    'button[eamxButton], a[eamxButton], button[eamx-button], a[eamx-button]',
  host: {
    'data-slot': 'button',
    '[class]': 'computedClass()',
    '[attr.tabindex]': 'disabled() ? -1 : undefined',
    '[attr.disabled]': '!isAnchor && disabled() || null',
    '[attr.data-disabled]': 'disabled() || null',
  },
})
export class Button {
  protected readonly isAnchor = inject(HOST_TAG_NAME) === 'a';
  private readonly config = injectButtonConfig();
  readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly disabled = model<string | boolean>(false);
  readonly variant = input<ButtonVariants['variant']>(this.config.variant);
  public readonly size = input<ButtonVariants['size']>(this.config.size);

  protected readonly computedClass = computed(() =>
    buttonVariants({ variant: this.variant(), size: this.size() })
  );

  constructor() {
    if (this.isAnchor) {
      fromEvent(this.elementRef.nativeElement, 'click')
        .pipe(
          filter(() => booleanAttribute(this.disabled())),
          takeUntilDestroyed()
        )
        .subscribe((event: Event) => {
          event.preventDefault();
          event.stopImmediatePropagation();
        });
    }
  }
}
