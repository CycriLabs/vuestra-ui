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
  host: {
    class: 'eamx-popover-trigger',
    '(click)': 'handleClick($event)',
  },
  standalone: false,
})
export class PopoverTriggerDirective implements OnDestroy {
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly popoverService = inject(PopoverService);
  private readonly destroyRef = inject(DestroyRef);

  readonly eamxPopoverTriggerFor = input<TemplateRef<any> | null>();
  readonly eamxPopoverWidth = input('');
  readonly eamxPopoverPosition = input<ConnectionPositionPair[]>();
  /**
   * Data to be passed along to any lazily-rendered content.
   */
  readonly eamxPopoverTriggerData = input<unknown>();

  readonly eamxPopoverOpened = output<void>();
  readonly eamxPopoverClosed = output<void>();

  private popoverRef: PopoverRef<unknown> | undefined;

  ngOnDestroy() {
    if (this.popoverRef) {
      this.popoverRef.close();
    }
  }

  handleClick(): void {
    if (this.eamxPopoverTriggerFor()) {
      this.openPopover();
    }
  }

  openPopover(): void {
    const popoverRef = this.eamxPopoverTriggerFor();
    if (!popoverRef) {
      return;
    }

    this.popoverRef = this.popoverService.open(
      popoverRef,
      this.elementRef.nativeElement,
      {
        hasBackdrop: true,
        width: this.eamxPopoverWidth(),
        position: this.eamxPopoverPosition(),
        data: this.eamxPopoverTriggerData(),
      }
    );
    this.popoverRef.afterClosed$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.eamxPopoverClosed.emit());
    this.eamxPopoverOpened.emit();
  }
}
