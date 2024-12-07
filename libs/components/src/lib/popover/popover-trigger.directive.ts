import { ConnectionPositionPair } from '@angular/cdk/overlay';
import {
  Directive,
  ElementRef,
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

  private popoverRef?: PopoverRef<any>;

  constructor(
    private readonly elementRef: ElementRef<HTMLElement>,
    private readonly popoverService: PopoverService
  ) {}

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
