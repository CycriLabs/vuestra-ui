import { ConnectionPositionPair } from '@angular/cdk/overlay';
import {
  Directive,
  ElementRef,
  inject,
  Input,
  OnDestroy,
  TemplateRef,
} from '@angular/core';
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
  @Input('eamxPopoverTriggerFor')
  set popover(value: TemplateRef<any> | null) {
    if (value === this._popover) {
      return;
    }

    this._popover = value;
  }

  get popover(): TemplateRef<any> | null {
    return this._popover;
  }

  private _popover: TemplateRef<any> | null = null;

  @Input() eamxPopoverWidth = '';
  @Input() eamxPopoverPosition?: ConnectionPositionPair[];

  /** Data to be passed along to any lazily-rendered content. */
  @Input() eamxPopoverTriggerData: any;

  readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly popoverService = inject(PopoverService);

  private popoverRef?: PopoverRef<any>;

  ngOnDestroy() {
    this.popoverRef?.close();
  }

  openPopover(): void {
    if (!this.popover) {
      return;
    }

    this.popoverRef = this.popoverService.open(
      this.popover,
      this.elementRef.nativeElement,
      {
        hasBackdrop: true,
        width: this.eamxPopoverWidth,
        position: this.eamxPopoverPosition,
        data: this.eamxPopoverTriggerData,
      }
    );
  }

  /** Handles click events on the trigger. */
  handleClick(): void {
    if (this.popover) {
      this.openPopover();
    }
  }
}
