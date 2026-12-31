import { CdkTrapFocus } from '@angular/cdk/a11y';
import { CdkConnectedOverlay } from '@angular/cdk/overlay';
import {
  afterRenderEffect,
  booleanAttribute,
  Component,
  computed,
  ElementRef,
  input,
  model,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { FormValueControl } from '@angular/forms/signals';
import { DateFormatOptions } from '@vuestra/core/l10n';
import { cva } from '../core';
import { DatePickerCalendar } from '../date-picker/date-picker-calendar';
import {
  DATE_PICKER_POPUP_CLASS,
  DATE_PICKER_POSITIONS,
  provideHostDirectionality,
} from '../date-picker/date-picker-field';
import { DateTimeDisplayComponent } from '../date-time-display';
import { FormFieldControl } from '../form-field/form-field-control';

let nextId = 0;

export const interactiveDatepickerTriggerVariants = cva(
  'focus-visible:ring-ring/50 w-full rounded-sm text-start outline-none focus-visible:ring-[3px]',
  {
    variants: {
      state: {
        enabled: 'cursor-pointer',
        disabled: 'cursor-not-allowed opacity-50',
        readonly: 'cursor-default',
      },
      invalid: {
        true: 'text-destructive',
        false: '',
      },
    },
    defaultVariants: {
      state: 'enabled',
      invalid: false,
    },
  }
);

/**
 * A date shown as text that opens a calendar to change it, e.g. in attribute
 * lists. Escape closes the calendar and returns to the date.
 *
 * Implements `FormValueControl<Date | null>`, so it can be bound with
 * `[formField]`, also inside `vx-form-field`.
 *
 * @example
 * ```html
 * <vx-interactive-datepicker [(value)]="dueDate" />
 * <vx-interactive-datepicker [formField]="form.followUp" />
 * ```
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
      data-test="trigger"
      type="button"
      [attr.aria-controls]="expanded() ? popupId : null"
      [attr.aria-describedby]="ariaDescribedby()"
      [attr.aria-disabled]="readonly() || null"
      [attr.aria-expanded]="interactive() ? expanded() : null"
      [attr.aria-haspopup]="interactive() ? 'dialog' : null"
      [attr.aria-invalid]="errorState() || null"
      [attr.aria-label]="ariaLabel()"
      [attr.aria-labelledby]="ariaLabelledby()"
      [attr.id]="id()"
      [class]="triggerClass()"
      [disabled]="disabled()"
      (blur)="onBlur()"
      (click)="expanded() ? close() : openPicker()"
    >
      @if (value(); as date) {
        <vx-date-time [date]="date" [options]="options()" />
      } @else {
        <span class="text-muted-foreground">{{ placeholder() }}</span>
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
        (keydown.escape)="$event.stopPropagation(); close(true)"
      >
        <vx-date-picker-calendar
          [max]="max() ?? null"
          [min]="min() ?? null"
          [selected]="value()"
          (selectedChange)="value.set($event)"
          (selectionDone)="close(true)"
        />
      </div>
    </ng-template>
  `,
  providers: [
    provideHostDirectionality(),
    { provide: FormFieldControl, useExisting: InteractiveDatepicker },
  ],
  host: {
    class: 'block',
    '[attr.id]': 'null',
    '[attr.aria-label]': 'null',
    '[attr.aria-labelledby]': 'null',
    '[attr.aria-describedby]': 'null',
  },
})
export class InteractiveDatepicker
  extends FormFieldControl
  implements FormValueControl<Date | null>
{
  private readonly trigger =
    viewChild.required<ElementRef<HTMLButtonElement>>('trigger');
  private readonly calendar = viewChild(DatePickerCalendar);

  /** The picked date; with `[formField]` the field value. */
  readonly value = model<Date | null>(null);
  readonly options = input<DateFormatOptions>({ dateStyle: 'medium' });
  readonly placeholder = input<string>('Select date');
  /** The earliest day; set by `[formField]` from `minDate()`. */
  readonly min = input<Date | undefined>();
  /** The latest day; set by `[formField]` from `maxDate()`. */
  readonly max = input<Date | undefined>();
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Focusable, but doesn't open the calendar; set by `[formField]`. */
  readonly readonly = input(false, { transform: booleanAttribute });
  /** The id of the trigger, for a label. */
  readonly id = input<string>();
  readonly ariaLabel = input<string>();
  readonly ariaLabelledby = input<string>();
  readonly ariaDescribedby = input<string>();

  /** Emits when the date was left; marks the bound field as touched. */
  readonly touch = output<void>();

  protected readonly popupId = `vx-interactive-datepicker-${nextId++}`;
  protected readonly popupClass = DATE_PICKER_POPUP_CLASS;
  protected readonly positions = DATE_PICKER_POSITIONS;
  protected readonly expanded = signal(false);

  protected readonly interactive = computed(
    () => !this.disabled() && !this.readonly()
  );
  protected readonly triggerClass = computed(() =>
    interactiveDatepickerTriggerVariants({
      state: this.disabled()
        ? 'disabled'
        : this.readonly()
          ? 'readonly'
          : 'enabled',
      invalid: this.errorState(),
    })
  );

  constructor() {
    super();
    afterRenderEffect(() => {
      if (this.expanded()) {
        untracked(() => this.calendar()?.focusActiveCell());
      }
    });
  }

  openPicker() {
    if (this.interactive()) {
      this.expanded.set(true);
    }
  }

  close(refocus = false) {
    if (!this.expanded()) {
      return;
    }
    this.expanded.set(false);
    this.touch.emit();
    if (refocus) {
      this.trigger().nativeElement.focus();
    }
  }

  /** Focuses the date, e.g. for `focusFirstInvalidField`. */
  focus(options?: FocusOptions) {
    this.trigger().nativeElement.focus(options);
  }

  protected onBlur() {
    // the focus moves into the calendar when it opens
    if (!this.expanded()) {
      this.touch.emit();
    }
  }
}
