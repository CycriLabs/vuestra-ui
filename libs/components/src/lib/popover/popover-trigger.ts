import { ConnectionPositionPair } from '@angular/cdk/overlay';
import {
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  input,
  OnDestroy,
  output,
  TemplateRef,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { PopoverRef } from './popover-ref';
import { PopoverService } from './popover.service';

@Directive({
  selector: '[vxPopoverTriggerFor]',
  host: {
    class: 'vx-popover-trigger',
    'aria-haspopup': 'true',
    '[attr.aria-expanded]': 'popoverOpen',
    '(click)': 'handleClick()',
    '(mouseenter)': 'handleMouseEnter()',
    '(mouseleave)': 'handleMouseLeave()',
  },
})
export class PopoverTrigger implements OnDestroy {
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly popoverService = inject(PopoverService);
  private readonly destroyRef = inject(DestroyRef);

  /**
   * Defines the trigger event type for the popover. Can be 'click' or 'hover'.
   */
  readonly vxPopoverTriggerMode = input<'click' | 'hover'>('click');
  readonly vxPopoverTriggerFor = input<TemplateRef<unknown> | null>();
  readonly vxPopoverWidth = input('');
  readonly vxPopoverPosition = input<ConnectionPositionPair[]>();
  readonly vxPopoverShowDelay = input<number>(0);
  readonly vxPopoverHideDelay = input<number>(2000);
  /**
   * Data to be passed along to any lazily-rendered content.
   */
  readonly vxPopoverTriggerData = input<unknown>();

  /**
   * Emitted when the popover has been opened.
   */
  readonly vxPopoverOpened = output<void>();
  /**
   * Emitted when the popover has been closed.
   */
  readonly vxPopoverClosed = output<void>();

  protected popoverOpen = false;
  private popoverRef: PopoverRef<unknown> | undefined;
  private mouseoverTimer: any;

  ngOnDestroy() {
    this.closePopover();
  }

  handleClick(): void {
    if (this.vxPopoverTriggerMode() !== 'click') {
      return;
    }

    this.handleEvent();
  }

  /**
   * Handles mouse enter on the trigger for hover popovers.
   */
  handleMouseEnter(): void {
    if (this.vxPopoverTriggerMode() !== 'hover') {
      return;
    }

    this.mouseoverTimer = setTimeout(() => {
      this.openPopover();
    }, this.vxPopoverShowDelay());
  }

  /**
   * Handles mouse leave on the trigger for hover popovers.
   */
  handleMouseLeave(): void {
    if (this.vxPopoverTriggerMode() !== 'hover') {
      return;
    }

    if (this.mouseoverTimer) {
      clearTimeout(this.mouseoverTimer);
      this.mouseoverTimer = undefined;
    }

    if (this.popoverOpen) {
      setTimeout(() => {
        if (this.popoverRef && !this.popoverRef.disableClose) {
          this.popoverRef.close();
          this.closePopover();
        }
      }, this.vxPopoverHideDelay());
    }
  }

  private handleEvent(): void {
    if (this.vxPopoverTriggerFor()) {
      this.openPopover();
    }
  }

  private openPopover(): void {
    const popoverRef = this.vxPopoverTriggerFor();
    if (!popoverRef) {
      return;
    }

    this.popoverRef = this.popoverService.open(
      popoverRef,
      this.elementRef.nativeElement,
      {
        hasBackdrop: this.vxPopoverTriggerMode() === 'hover' ? false : true,
        width: this.vxPopoverWidth(),
        position: this.vxPopoverPosition(),
        data: this.vxPopoverTriggerData(),
        triggerMode: this.vxPopoverTriggerMode(),
        hideDelay: this.vxPopoverHideDelay(),
      }
    );
    this.popoverRef.afterClosed$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.closePopover());
    this.setIsPopoverOpen(true);
  }

  private closePopover(): void {
    if (this.mouseoverTimer) {
      clearTimeout(this.mouseoverTimer);
      this.mouseoverTimer = undefined;
    }

    if (this.popoverRef) {
      // create a local copy to first unset the global ref and then close it
      // if we don't do ths, the ref.close() call would trigger another
      // closePopover call causting an infinite loop (via afterClosed$ subscription)
      const ref = this.popoverRef;
      this.popoverRef = undefined;
      ref.close();
    }

    this.setIsPopoverOpen(false);
  }

  private setIsPopoverOpen(isOpen: boolean): void {
    if (isOpen !== this.popoverOpen) {
      this.popoverOpen = isOpen;
      if (this.popoverOpen) {
        this.vxPopoverOpened.emit();
      } else {
        this.vxPopoverClosed.emit();
      }
    }
  }
}
