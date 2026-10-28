import {
  booleanAttribute,
  computed,
  Directive,
  ElementRef,
  HOST_TAG_NAME,
  inject,
  input,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter, fromEvent } from 'rxjs';
import { CONTROL_HEIGHTS, cva, VariantProps } from '../core';
import { injectButtonConfig } from './default-config.providers';

export const buttonVariants = cva(
  'vx-button inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-(--button-radius) text-sm [font-weight:var(--button-font-weight)] hover:-translate-y-px hover:shadow-(--button-hover-shadow) active:translate-y-0 disabled:pointer-events-none disabled:opacity-50 disabled:select-none',
  {
    variants: {
      variant: {
        default:
          'bg-primary text-primary-foreground active:bg-primary/80 hover:bg-primary/90 active:shadow-inner',
        secondary:
          'bg-secondary text-secondary-foreground active:bg-secondary/70 hover:bg-secondary/80 active:shadow-inner',
        destructive:
          'bg-destructive text-destructive-foreground active:bg-destructive/80 hover:bg-destructive/90 active:shadow-inner',
        outline:
          'bg-background active:bg-secondary/50 hover:bg-secondary hover:text-secondary-foreground border shadow-xs active:shadow-inner',
        none: 'hover:bg-secondary/80',
        link: 'text-primary active:text-primary/80 underline-offset-4 [--button-hover-shadow:0_0_#0000] hover:translate-y-0 hover:underline',
      },
      size: {
        default: `${CONTROL_HEIGHTS.default} px-4`,
        sm: `${CONTROL_HEIGHTS.sm} px-3`,
        lg: `${CONTROL_HEIGHTS.lg} px-6`,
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
  selector: 'button[vxButton], a[vxButton], button[vx-button], a[vx-button]',
  host: {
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

  readonly disabled = input(false, { transform: booleanAttribute });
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
