import { CdkTrapFocus } from '@angular/cdk/a11y';
import { CdkConnectedOverlay } from '@angular/cdk/overlay';
import {
  afterRenderEffect,
  booleanAttribute,
  Component,
  computed,
  ElementRef,
  input,
  linkedSignal,
  model,
  output,
  untracked,
  viewChild,
} from '@angular/core';
import { FormValueControl, MAX_DATE, MIN_DATE } from '@angular/forms/signals';
import { TranslocoPipe } from '@vuestra/core/i18n';
import { injectLocale } from '@vuestra/core/l10n';
import { Button } from '../button';
import { FormFieldControl } from '../form-field/form-field-control';
import { Icon } from '../icon';
import { formatDate, formatPattern, parseDate } from './date-format';
import { DatePickerCalendar } from './date-picker-calendar';
import {
  DATE_PICKER_INPUT_CLASS,
  DATE_PICKER_POPUP_CLASS,
  DATE_PICKER_POSITIONS,
  datePickerFieldVariants,
  DatePickerFieldVariants,
  provideHostDirectionality,
} from './date-picker-field';
import { DateFilter, DateRange } from './date-utils';

type RangePart = 'start' | 'end';

let nextId = 0;

/**
 * Two text fields for the start and end day of a range, with a popup to pick
 * both in a calendar: the first click picks the start, the second the end.
 * Typed text is parsed in the format of the locale; an end before the start
 * swaps them.
 *
 * @example
 * <vx-date-range-picker [(value)]="range" />
 */
@Component({
  selector: 'vx-date-range-picker',
  imports: [
    Button,
    CdkConnectedOverlay,
    CdkTrapFocus,
    DatePickerCalendar,
    Icon,
    TranslocoPipe,
  ],
  template: `
    <div
      #origin
      [attr.data-disabled]="disabled() || null"
      [attr.data-invalid]="showInvalid() || null"
      [class]="fieldClass()"
    >
      <input
        #start
        autocomplete="off"
        data-test="start"
        [attr.aria-invalid]="startInvalid() || errorState() || null"
        [attr.aria-label]="startLabel() || ('datePicker.start' | transloco)"
        [attr.aria-required]="required() || null"
        [attr.id]="id() || null"
        [class]="inputClass"
        [disabled]="disabled()"
        [placeholder]="placeholder()"
        [readOnly]="readonly()"
        [value]="startText()"
        (blur)="onBlur('start', $event)"
        (input)="onInput('start', $event)"
        (keydown.alt.arrowdown)="open()"
      />
      <span aria-hidden="true" class="text-muted-foreground">–</span>
      <input
        #end
        autocomplete="off"
        data-test="end"
        [attr.aria-invalid]="endInvalid() || errorState() || null"
        [attr.aria-label]="endLabel() || ('datePicker.end' | transloco)"
        [attr.aria-required]="required() || null"
        [class]="inputClass"
        [disabled]="disabled()"
        [placeholder]="placeholder()"
        [readOnly]="readonly()"
        [value]="endText()"
        (blur)="onBlur('end', $event)"
        (input)="onInput('end', $event)"
        (keydown.alt.arrowdown)="open()"
      />
      <button
        #toggleButton
        aria-haspopup="dialog"
        data-test="toggle"
        size="icon-xs"
        type="button"
        variant="none"
        vx-button
        [attr.aria-controls]="expanded() ? popupId : null"
        [attr.aria-expanded]="expanded()"
        [attr.aria-label]="'datePicker.openCalendar' | transloco"
        [disabled]="!interactive()"
        (click)="expanded() ? close() : open()"
      >
        <vx-icon class="text-muted-foreground" size="s"> date_range </vx-icon>
      </button>
    </div>

    <ng-template
      [cdkConnectedOverlay]="{
        origin: origin,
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
        [attr.aria-label]="startLabel() || ('datePicker.start' | transloco)"
        [class]="popupClass"
        [id]="popupId"
        (keydown.escape)="$event.stopPropagation(); close(true)"
      >
        <vx-date-picker-calendar
          selectionMode="range"
          [dateFilter]="dateFilter()"
          [firstDayOfWeek]="firstDayOfWeek()"
          [locale]="resolvedLocale()"
          [max]="limitMax()"
          [min]="limitMin()"
          [range]="value()"
          [startAt]="startAt()"
          (rangeChange)="value.set($event)"
          (selectionDone)="close(true)"
        />
      </div>
    </ng-template>
  `,
  providers: [
    { provide: FormFieldControl, useExisting: DateRangePicker },
    provideHostDirectionality(),
  ],
  host: {
    class: 'block',
    '[attr.id]': 'null',
  },
})
export class DateRangePicker
  extends FormFieldControl
  implements FormValueControl<DateRange | null>
{
  private readonly startElement =
    viewChild.required<ElementRef<HTMLInputElement>>('start');
  private readonly endElement =
    viewChild.required<ElementRef<HTMLInputElement>>('end');
  private readonly toggleElement =
    viewChild.required<ElementRef<HTMLButtonElement>>('toggleButton');
  private readonly calendar = viewChild(DatePickerCalendar);

  private readonly appLocale = injectLocale();

  readonly value = model<DateRange | null>(null);
  /**
   * The earliest day; by default the one of `minDateRange()` in the schema of
   * the bound field. (`min` would be typed as a range by `FormValueControl`.)
   */
  readonly minDate = input<Date | null>(null);
  /** The latest day; by default the one of `maxDateRange()`. */
  readonly maxDate = input<Date | null>(null);
  /** Disables the days for which it returns `false`. */
  readonly dateFilter = input<DateFilter | null>(null);
  readonly startAt = input<Date | null>(null);
  /** Locale of the format and the names; the app locale by default. */
  readonly locale = input<string | null>(null);
  readonly firstDayOfWeek = input<number | null>(null);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  /** Announces both fields as required; set by `[formField]`. */
  readonly required = input(false, { transform: booleanAttribute });
  /** The id of the start field, for its label. */
  readonly id = input<string>();
  readonly startLabel = input<string>();
  readonly endLabel = input<string>();
  readonly size = input<DatePickerFieldVariants['size']>('default');
  readonly expanded = model(false);

  readonly touch = output<void>();

  protected readonly limitMin = computed(
    () => this.minDate() ?? this.fieldLimit(MIN_DATE)
  );
  protected readonly limitMax = computed(
    () => this.maxDate() ?? this.fieldLimit(MAX_DATE)
  );

  protected readonly popupId = `vx-date-range-picker-popup-${nextId++}`;
  protected readonly inputClass = DATE_PICKER_INPUT_CLASS;
  protected readonly popupClass = DATE_PICKER_POPUP_CLASS;
  protected readonly positions = DATE_PICKER_POSITIONS;

  protected readonly resolvedLocale = computed(
    () => this.locale() || this.appLocale()
  );

  /** The text of the fields; reset to the value when it changes. */
  protected readonly startText = linkedSignal(() =>
    formatDate(this.value()?.start, 'date', this.resolvedLocale())
  );
  protected readonly endText = linkedSignal(() =>
    formatDate(this.value()?.end, 'date', this.resolvedLocale())
  );

  protected readonly startInvalid = computed(
    () => this.parse(this.startText()) === undefined
  );
  protected readonly endInvalid = computed(
    () => this.parse(this.endText()) === undefined
  );

  protected readonly placeholder = computed(() =>
    formatPattern('date', this.resolvedLocale())
  );

  protected readonly interactive = computed(
    () => !this.disabled() && !this.readonly()
  );

  protected readonly showInvalid = computed(
    () => this.errorState() || this.startInvalid() || this.endInvalid()
  );

  protected readonly fieldClass = computed(() =>
    datePickerFieldVariants({ size: this.size() })
  );

  constructor() {
    super();
    afterRenderEffect(() => {
      if (this.expanded()) {
        untracked(() => this.calendar()?.focusActiveCell());
      }
    });
  }

  focus(options?: FocusOptions) {
    this.startElement().nativeElement.focus(options);
  }

  open() {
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
      this.toggleElement().nativeElement.focus();
    }
  }

  protected onInput(part: RangePart, event: Event) {
    const text = (event.target as HTMLInputElement).value;
    (part === 'start' ? this.startText : this.endText).set(text);
    const date = this.parse(text);
    if (date === undefined) {
      return;
    }
    const current = this.value() ?? { start: null, end: null };
    const next = { ...current, [part]: date };
    this.value.set(next.start || next.end ? next : null);
    // keep the typed text while the value is formatted differently
    (part === 'start' ? this.startText : this.endText).set(text);
  }

  protected onBlur(part: RangePart, event: FocusEvent) {
    const range = this.value();
    const text = part === 'start' ? this.startText : this.endText;
    // a new range is reversed until its second day is entered
    const other = part === 'start' ? this.endElement() : this.startElement();
    const leaving = event.relatedTarget !== other.nativeElement;
    if (leaving && range?.start && range.end && range.start > range.end) {
      this.value.set({ start: range.end, end: range.start });
    } else if (this.parse(text()) !== undefined) {
      // show a valid date in the format of the locale
      text.set(formatDate(range?.[part], 'date', this.resolvedLocale()));
    }
    if (!this.expanded()) {
      this.touch.emit();
    }
  }

  private fieldLimit(key: typeof MIN_DATE | typeof MAX_DATE): Date | null {
    return this.formField?.state().metadata(key)?.() ?? null;
  }

  private parse(text: string): Date | null | undefined {
    return parseDate(text, 'date', this.resolvedLocale());
  }
}
