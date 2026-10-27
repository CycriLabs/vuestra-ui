import { CdkTrapFocus } from '@angular/cdk/a11y';
import { CdkConnectedOverlay } from '@angular/cdk/overlay';
import {
  afterRenderEffect,
  Component,
  computed,
  ElementRef,
  input,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { DateFormatOptions } from '@eam-js/core/l10n';
import { DatePickerCalendar } from '../date-picker/date-picker-calendar';
import {
  DATE_PICKER_POPUP_CLASS,
  DATE_PICKER_POSITIONS,
  provideHostDirectionality,
} from '../date-picker/date-picker-field';
import { DateTimeDisplayComponent } from '../date-time-display';

let nextId = 0;

/**
 * A date shown as text that opens a calendar to change it, e.g. in attribute
 * lists. Escape closes the calendar and returns to the date.
 */
@Component({
  selector: 'vx-interactive-datepicker',
  imports: [
    CdkConnectedOverlay,
    CdkTrapFocus,
    DateTimeDisplayComponent,
    DatePickerCalendar,
  ],
  template: `
    <button
      #trigger
      aria-haspopup="dialog"
      class="w-full cursor-pointer text-start"
      data-test="trigger"
      type="button"
      [attr.aria-controls]="expanded() ? popupId : null"
      [attr.aria-expanded]="expanded()"
      (click)="expanded() ? close() : openPicker()"
    >
      @if (pickerDate(); as date) {
        <vx-date-time [date]="date" [options]="options()" />
      } @else {
        <span class="vx-text-muted">{{ placeholder() }}</span>
      }
    </button>

    <ng-template
      [cdkConnectedOverlay]="{
        origin: trigger,
        usePopover: 'inline',
        positions: positions,
        viewportMargin: 8,
      }"
      [cdkConnectedOverlayDisableClose]="true"
      [cdkConnectedOverlayOpen]="expanded()"
      (detach)="close()"
      (overlayOutsideClick)="close()"
    >
      <div
        aria-modal="true"
        cdkTrapFocus
        data-test="popup"
        role="dialog"
        [attr.aria-label]="placeholder()"
        [class]="popupClass"
        [id]="popupId"
        (keydown.escape)="close(true)"
      >
        <vx-date-picker-calendar
          [selected]="pickerDate()"
          (selectedChange)="onDateChange($event)"
          (selectionDone)="close(true)"
        />
      </div>
    </ng-template>
  `,
  providers: [provideHostDirectionality()],
  host: { class: 'block' },
})
export class InteractiveDatepicker {
  private readonly trigger =
    viewChild.required<ElementRef<HTMLButtonElement>>('trigger');
  private readonly calendar = viewChild(DatePickerCalendar);

  readonly date = input<Date | string | number | null | undefined>();
  readonly options = input<DateFormatOptions>({ dateStyle: 'medium' });
  readonly placeholder = input<string>('Select date');

  readonly dateChange = output<Date | null>();

  protected readonly popupId = `vx-interactive-datepicker-${nextId++}`;
  protected readonly popupClass = DATE_PICKER_POPUP_CLASS;
  protected readonly positions = DATE_PICKER_POSITIONS;
  protected readonly expanded = signal(false);
  protected readonly pickerDate = computed(() => this.toDate(this.date()));

  constructor() {
    afterRenderEffect(() => {
      if (this.expanded()) {
        untracked(() => this.calendar()?.focusActiveCell());
      }
    });
  }

  openPicker() {
    this.expanded.set(true);
  }

  close(refocus = false) {
    this.expanded.set(false);
    if (refocus) {
      this.trigger().nativeElement.focus();
    }
  }

  protected onDateChange(date: Date | null) {
    this.dateChange.emit(date);
  }

  private toDate(
    value: Date | string | number | null | undefined
  ): Date | null {
    if (value == null) {
      return null;
    }
    if (value instanceof Date) {
      return value;
    }
    const date = new Date(value);
    return isNaN(date.getTime()) ? null : date;
  }
}
