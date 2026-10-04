import { AriaDescriber, FocusMonitor } from '@angular/cdk/a11y';
import { ESCAPE, hasModifierKey } from '@angular/cdk/keycodes';
import {
  ConnectionPositionPair,
  FlexibleConnectedPositionStrategy,
  Overlay,
  OverlayRef,
} from '@angular/cdk/overlay';
import { ComponentPortal } from '@angular/cdk/portal';
import {
  booleanAttribute,
  ComponentRef,
  DestroyRef,
  Directive,
  effect,
  ElementRef,
  inject,
  input,
  numberAttribute,
  OnDestroy,
  signal,
  untracked,
  ViewContainerRef,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';
import { ClassValue } from '../core';
import { injectTooltipConfig, TooltipSide } from './default-config.providers';
import { TooltipContent, TooltipMessage } from './tooltip-content';
import { buildPositions, parsePosition } from './tooltip-position';

/** Grace period so the pointer can move from the trigger onto the tooltip. */
const POINTER_LEAVE_GRACE_MS = 100;

/**
 * Shows a small floating label when the host element is hovered or focused via keyboard.
 *
 * @example
 * <button eamxTooltip="Delete entry">…</button>
 * <button [eamxTooltip]="richTooltip" eamxTooltipSide="right">…</button>
 */
@Directive({
  selector: '[eamxTooltip]',
  host: {
    class: 'eamx-tooltip-trigger',
    '[attr.data-state]': 'isOpen() ? "open" : "closed"',
    '(pointerenter)': 'handlePointerEnter($event)',
    '(pointerleave)': 'handlePointerLeave($event)',
    '(pointerdown)': 'hide(0)',
    '(keydown)': 'handleKeydown($event)',
  },
  exportAs: 'eamxTooltip',
})
export class Tooltip implements OnDestroy {
  private readonly config = injectTooltipConfig();
  private readonly overlay = inject(Overlay);
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly viewContainerRef = inject(ViewContainerRef);
  private readonly ariaDescriber = inject(AriaDescriber);
  private readonly focusMonitor = inject(FocusMonitor);
  private readonly destroyRef = inject(DestroyRef);

  /**
   * Content of the tooltip. Either a plain string or a template. Templates receive
   * `eamxTooltipContext` as `$implicit` context.
   */
  readonly message = input<TooltipMessage | null | undefined>(undefined, {
    alias: 'eamxTooltip',
  });
  /**
   * Preferred side of the trigger. Flips to the opposite side if there is not enough space.
   */
  readonly side = input<TooltipSide>(this.config.side, {
    alias: 'eamxTooltipSide',
  });
  /**
   * Delay in ms before the tooltip is shown on hover.
   */
  readonly showDelay = input(this.config.showDelay, {
    alias: 'eamxTooltipShowDelay',
    transform: numberAttribute,
  });
  /**
   * Delay in ms before the tooltip is hidden after the pointer left the trigger.
   */
  readonly hideDelay = input(this.config.hideDelay, {
    alias: 'eamxTooltipHideDelay',
    transform: numberAttribute,
  });
  /**
   * Distance in px between trigger and tooltip.
   */
  readonly offset = input(this.config.offset, {
    alias: 'eamxTooltipOffset',
    transform: numberAttribute,
  });
  /**
   * Disables the tooltip. An open tooltip is hidden immediately.
   */
  readonly disabled = input(false, {
    alias: 'eamxTooltipDisabled',
    transform: booleanAttribute,
  });
  /**
   * Additional classes applied to the tooltip panel.
   */
  readonly panelClass = input<ClassValue>(undefined, {
    alias: 'eamxTooltipPanelClass',
  });
  /**
   * Context passed to a template message as `$implicit`.
   */
  readonly context = input<unknown>(undefined, {
    alias: 'eamxTooltipContext',
  });

  private readonly _isOpen = signal(false);
  /** Whether the tooltip is currently shown. */
  readonly isOpen = this._isOpen.asReadonly();

  private overlayRef: OverlayRef | undefined;
  private positionStrategy: FlexibleConnectedPositionStrategy | undefined;
  private contentRef: ComponentRef<TooltipContent> | undefined;
  private showTimer: ReturnType<typeof setTimeout> | undefined;
  private hideTimer: ReturnType<typeof setTimeout> | undefined;
  private describedMessage: string | undefined;

  constructor() {
    this.focusMonitor
      .monitor(this.elementRef)
      .pipe(takeUntilDestroyed())
      .subscribe(origin => {
        if (origin === 'keyboard') {
          this.show(0);
        } else if (!origin) {
          this.hide(0);
        }
      });

    effect(() => {
      const message = this.message();
      const disabled = this.disabled();
      untracked(() => {
        this.updateAriaDescription(disabled ? undefined : message);
        if (disabled || !hasContent(message)) {
          this.hide(0);
        }
      });
    });

    effect(() => {
      const message = this.message();
      const context = this.context();
      const panelClass = this.panelClass();
      untracked(() => {
        if (hasContent(message)) {
          this.contentRef?.setInput('message', message);
        }
        this.contentRef?.setInput('context', context);
        this.contentRef?.setInput('panelClass', panelClass);
      });
    });
  }

  ngOnDestroy() {
    clearTimeout(this.showTimer);
    clearTimeout(this.hideTimer);
    this.focusMonitor.stopMonitoring(this.elementRef);
    this.updateAriaDescription(undefined);
    this.overlayRef?.dispose();
    this.contentRef = undefined;
  }

  /**
   * Shows the tooltip after the given delay.
   */
  show(delay: number = this.showDelay()): void {
    clearTimeout(this.hideTimer);
    if (this.disabled() || !hasContent(this.message()) || this.isOpen()) {
      return;
    }

    clearTimeout(this.showTimer);
    this.showTimer = setTimeout(() => this.open(), delay);
  }

  /**
   * Hides the tooltip after the given delay.
   */
  hide(delay: number = this.hideDelay()): void {
    clearTimeout(this.showTimer);
    if (!this.isOpen()) {
      return;
    }

    clearTimeout(this.hideTimer);
    this.hideTimer = setTimeout(() => this.close(), delay);
  }

  /**
   * Toggles the tooltip without delay.
   */
  toggle(): void {
    if (this.isOpen()) {
      this.hide(0);
    } else {
      this.show(0);
    }
  }

  protected handlePointerEnter(event: PointerEvent): void {
    // tooltips are not meant for touch interaction, tapping would otherwise flash them
    if (event.pointerType !== 'touch') {
      this.show();
    }
  }

  protected handlePointerLeave(event: PointerEvent): void {
    const target = event.relatedTarget as Node | null;
    if (target && this.overlayRef?.overlayElement.contains(target)) {
      return;
    }

    this.hide(Math.max(this.hideDelay(), POINTER_LEAVE_GRACE_MS));
  }

  protected handleKeydown(event: KeyboardEvent): void {
    if (this.isOpen() && event.keyCode === ESCAPE && !hasModifierKey(event)) {
      event.preventDefault();
      event.stopPropagation();
      this.hide(0);
    }
  }

  private open(): void {
    const overlayRef = this.overlayRef ?? this.createOverlay();
    this.positionStrategy?.withPositions(
      buildPositions(this.side(), this.offset())
    );

    const contentRef = this.contentRef ?? this.attachContent(overlayRef);
    contentRef.instance.show();
    overlayRef.updatePosition();
    this._isOpen.set(true);
  }

  private attachContent(overlayRef: OverlayRef): ComponentRef<TooltipContent> {
    const contentRef = overlayRef.attach(
      new ComponentPortal(TooltipContent, this.viewContainerRef)
    );
    contentRef.setInput('message', this.message());
    contentRef.setInput('context', this.context());
    contentRef.setInput('panelClass', this.panelClass());
    // afterHidden completes when the content is destroyed, no unsubscribe needed
    contentRef.instance.afterHidden.subscribe(() => {
      overlayRef.detach();
      this.contentRef = undefined;
    });
    this.contentRef = contentRef;
    return contentRef;
  }

  private close(): void {
    this._isOpen.set(false);
    this.contentRef?.instance.hide();
  }

  private createOverlay(): OverlayRef {
    this.positionStrategy = this.overlay
      .position()
      .flexibleConnectedTo(this.elementRef)
      .withFlexibleDimensions(false)
      .withPush(false)
      .withViewportMargin(8);

    this.positionStrategy.positionChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(change => {
        if (change.scrollableViewProperties.isOriginClipped) {
          this.hide(0);
          return;
        }
        this.applyPosition(change.connectionPair);
      });

    this.overlayRef = this.overlay.create({
      positionStrategy: this.positionStrategy,
      scrollStrategy: this.overlay.scrollStrategies.reposition({
        scrollThrottle: 20,
      }),
      panelClass: 'eamx-tooltip-panel',
    });

    this.overlayRef
      .keydownEvents()
      .pipe(
        filter(
          event =>
            this.isOpen() && event.keyCode === ESCAPE && !hasModifierKey(event)
        ),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(event => {
        event.preventDefault();
        event.stopPropagation();
        this.hide(0);
      });

    const overlayElement = this.overlayRef.overlayElement;
    overlayElement.addEventListener('pointerenter', () =>
      clearTimeout(this.hideTimer)
    );
    overlayElement.addEventListener('pointerleave', (event: PointerEvent) => {
      if (
        !this.elementRef.nativeElement.contains(event.relatedTarget as Node)
      ) {
        this.hide(Math.max(this.hideDelay(), POINTER_LEAVE_GRACE_MS));
      }
    });

    return this.overlayRef;
  }

  private applyPosition(pair: ConnectionPositionPair): void {
    const content = this.contentRef?.instance;
    if (!content) {
      return;
    }

    const { side, align } = parsePosition(pair);
    const rect = this.elementRef.nativeElement.getBoundingClientRect();
    content.side.set(side);
    content.align.set(align);
    content.anchorSize.set(
      side === 'top' || side === 'bottom' ? rect.width : rect.height
    );
  }

  private updateAriaDescription(
    message: TooltipMessage | null | undefined
  ): void {
    const element = this.elementRef.nativeElement;
    const next =
      typeof message === 'string' && message.trim() ? message : undefined;
    if (next === this.describedMessage) {
      return;
    }

    if (this.describedMessage) {
      this.ariaDescriber.removeDescription(
        element,
        this.describedMessage,
        'tooltip'
      );
    }
    if (next) {
      this.ariaDescriber.describe(element, next, 'tooltip');
    }
    this.describedMessage = next;
  }
}

function hasContent(message: TooltipMessage | null | undefined): boolean {
  return typeof message === 'string' ? message.trim() !== '' : !!message;
}
