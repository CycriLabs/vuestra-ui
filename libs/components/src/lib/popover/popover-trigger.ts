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
  selector: '[eamxPopoverTriggerFor]',
  standalone: false,
  host: {
    class: 'eamx-popover-trigger',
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
  readonly eamxPopoverTriggerMode = input<'click' | 'hover'>('click');
  readonly eamxPopoverTriggerFor = input<TemplateRef<unknown> | null>();
  readonly eamxPopoverWidth = input('');
  readonly eamxPopoverPosition = input<ConnectionPositionPair[]>();
  readonly eamxPopoverShowDelay = input<number>(0);
  readonly eamxPopoverHideDelay = input<number>(2000);
  /**
   * Data to be passed along to any lazily-rendered content.
   */
  readonly eamxPopoverTriggerData = input<unknown>();

  /**
   * Emitted when the popover has been opened.
   */
  readonly eamxPopoverOpened = output<void>();
  /**
   * Emitted when the popover has been closed.
   */
  readonly eamxPopoverClosed = output<void>();

  protected popoverOpen = false;
  private popoverRef: PopoverRef<unknown> | undefined;
  private mouseoverTimer: any;

  ngOnDestroy() {
    this.closePopover();
  }

  handleClick(): void {
    if (this.eamxPopoverTriggerMode() !== 'click') {
      return;
    }

    this.handleEvent();
  }

  /**
   * Handles mouse enter on the trigger for hover popovers.
   */
  handleMouseEnter(): void {
    if (this.eamxPopoverTriggerMode() !== 'hover') {
      return;
    }

    this.mouseoverTimer = setTimeout(() => {
      this.openPopover();
    }, this.eamxPopoverShowDelay());
  }

  /**
   * Handles mouse leave on the trigger for hover popovers.
   */
  handleMouseLeave(): void {
    if (this.eamxPopoverTriggerMode() !== 'hover') {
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
      }, this.eamxPopoverHideDelay());
    }
  }

  private handleEvent(): void {
    if (this.eamxPopoverTriggerFor()) {
      this.openPopover();
    }
  }

  private openPopover(): void {
    const popoverRef = this.eamxPopoverTriggerFor();
    if (!popoverRef) {
      return;
    }

    this.popoverRef = this.popoverService.open(
      popoverRef,
      this.elementRef.nativeElement,
      {
        hasBackdrop: this.eamxPopoverTriggerMode() === 'hover' ? false : true,
        width: this.eamxPopoverWidth(),
        position: this.eamxPopoverPosition(),
        data: this.eamxPopoverTriggerData(),
        triggerMode: this.eamxPopoverTriggerMode(),
        hideDelay: this.eamxPopoverHideDelay(),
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
        this.eamxPopoverOpened.emit();
      } else {
        this.eamxPopoverClosed.emit();
      }
    }
  }
}
