import { NgTemplateOutlet } from '@angular/common';
import {
  Component,
  computed,
  input,
  OnDestroy,
  signal,
  TemplateRef,
} from '@angular/core';
import { Subject } from 'rxjs';
import { ClassValue, clsx } from '../core';
import { TooltipSide } from './default-config.providers';

export type TooltipAlign = 'start' | 'center' | 'end';
export type TooltipMessage = string | TemplateRef<unknown>;

/** Duration of the leave animation, used as fallback if no animationend fires. */
const HIDE_ANIMATION_MS = 100;
/** Minimal distance of the arrow to the edges of the tooltip. */
const ARROW_EDGE_PADDING = '0.75rem';

const TRANSFORM_ORIGIN: Record<TooltipSide, string> = {
  top: 'bottom',
  right: 'left',
  bottom: 'top',
  left: 'right',
};

const SLIDE_FROM: Record<TooltipSide, string> = {
  top: '0 0.25rem',
  right: '-0.25rem 0',
  bottom: '0 -0.25rem',
  left: '0.25rem 0',
};

let nextId = 0;

/**
 * Floating panel rendered by the `vxTooltip` directive. Not meant to be used directly.
 */
@Component({
  selector: 'vx-tooltip-content',
  imports: [NgTemplateOutlet],
  template: `
    @if (template(); as template) {
      <ng-container
        [ngTemplateOutlet]="template"
        [ngTemplateOutletContext]="{ $implicit: context() }"
      />
    } @else {
      {{ message() }}
    }
    <span
      aria-hidden="true"
      class="vx-tooltip-arrow absolute size-2.5 rounded-[2px] bg-inherit"
      [style]="arrowStyle()"
    ></span>
  `,
  styles: `
    :host {
      transform-origin: var(--tooltip-origin);
      animation: vx-tooltip-enter 150ms ease-out;
    }

    :host([data-state='closed']) {
      animation: vx-tooltip-leave ${HIDE_ANIMATION_MS}ms ease-in forwards;
    }

    @keyframes vx-tooltip-enter {
      from {
        opacity: 0;
        scale: 0.95;
        translate: var(--tooltip-slide);
      }
    }

    @keyframes vx-tooltip-leave {
      to {
        opacity: 0;
        scale: 0.95;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      :host,
      :host([data-state='closed']) {
        animation: none;
      }
    }
  `,
  host: {
    role: 'tooltip',
    '[id]': 'id',
    '[class]': 'computedClass()',
    '[attr.data-side]': 'side()',
    '[attr.data-align]': 'align()',
    '[attr.data-state]': 'state()',
    '[style.--tooltip-origin]': 'transformOrigin()',
    '[style.--tooltip-slide]': 'slideFrom()',
    '(animationend)': 'handleAnimationEnd()',
  },
})
export class TooltipContent implements OnDestroy {
  readonly id = `vx-tooltip-${nextId++}`;

  readonly message = input<TooltipMessage>('');
  readonly context = input<unknown>();
  readonly panelClass = input<ClassValue>();

  /** Side the tooltip is currently rendered on (may differ from the preferred side after a flip). */
  readonly side = signal<TooltipSide>('top');
  /** Alignment of the tooltip relative to the trigger. */
  readonly align = signal<TooltipAlign>('center');
  /** Size of the trigger along the alignment axis, used to point the arrow at its center. */
  readonly anchorSize = signal(0);

  /** Emits once the leave animation has finished and the tooltip can be detached. */
  readonly afterHidden = new Subject<void>();

  protected readonly state = signal<'open' | 'closed'>('open');

  protected readonly template = computed(() => {
    const message = this.message();
    return message instanceof TemplateRef ? message : null;
  });

  protected readonly computedClass = computed(() =>
    clsx(
      'vx-tooltip relative block w-fit max-w-xs rounded-(--tooltip-radius) bg-(--tooltip-background) px-(--tooltip-padding-x) py-(--tooltip-padding-y) text-xs text-balance wrap-break-word text-(--tooltip-foreground) shadow-sm',
      this.panelClass()
    )
  );

  protected readonly transformOrigin = computed(
    () => TRANSFORM_ORIGIN[this.side()]
  );
  protected readonly slideFrom = computed(() => SLIDE_FROM[this.side()]);

  protected readonly arrowStyle = computed(() => {
    const side = this.side();
    const crossAxis = this.arrowCrossAxisPosition();
    switch (side) {
      case 'top':
        return {
          top: '100%',
          left: crossAxis,
          translate: '-50% -50%',
          rotate: '45deg',
        };
      case 'bottom':
        return {
          bottom: '100%',
          left: crossAxis,
          translate: '-50% 50%',
          rotate: '45deg',
        };
      case 'left':
        return {
          left: '100%',
          top: crossAxis,
          translate: '-50% -50%',
          rotate: '45deg',
        };
      case 'right':
        return {
          right: '100%',
          top: crossAxis,
          translate: '50% -50%',
          rotate: '45deg',
        };
    }
  });

  private hideFallbackTimer: ReturnType<typeof setTimeout> | undefined;

  ngOnDestroy() {
    clearTimeout(this.hideFallbackTimer);
    this.afterHidden.complete();
  }

  show() {
    clearTimeout(this.hideFallbackTimer);
    this.state.set('open');
  }

  hide() {
    if (this.state() === 'closed') {
      return;
    }

    this.state.set('closed');
    // animationend does not fire with reduced motion or when animations are unsupported
    this.hideFallbackTimer = setTimeout(
      () => this.finishHide(),
      HIDE_ANIMATION_MS + 50
    );
  }

  protected handleAnimationEnd() {
    this.finishHide();
  }

  private finishHide() {
    clearTimeout(this.hideFallbackTimer);
    if (this.state() === 'closed') {
      this.afterHidden.next();
    }
  }

  private arrowCrossAxisPosition(): string {
    const align = this.align();
    if (align === 'center') {
      return '50%';
    }

    const offset = `clamp(${ARROW_EDGE_PADDING}, ${this.anchorSize() / 2}px, calc(100% - ${ARROW_EDGE_PADDING}))`;
    return align === 'start' ? offset : `calc(100% - ${offset})`;
  }
}
