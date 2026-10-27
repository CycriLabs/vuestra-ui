import { CdkTrapFocus } from '@angular/cdk/a11y';
import { CdkConnectedOverlay } from '@angular/cdk/overlay';
import {
  afterRenderEffect,
  booleanAttribute,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  model,
  output,
  untracked,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormValueControl, transformedValue } from '@angular/forms/signals';
import { TranslocoPipe } from '@eam-js/core/i18n';
import { TranslocoLocaleService } from '@eam-js/core/l10n';
import { Button } from '../button';
import { FormFieldControl } from '../form-field/form-field-control';
import { Icon } from '../icon';
import { inputVariants } from '../input/input';
import {
  dayPeriods,
  DatePickerMode,
  formatDate,
  formatPattern,
  modeHasDate,
  modeHasTime,
  parseDate,
  usesTwelveHours,
} from './date-format';
import { DatePickerCalendar } from './date-picker-calendar';
import {
  DATE_PICKER_INPUT_CLASS,
  DATE_PICKER_POPUP_CLASS,
  DATE_PICKER_POSITIONS,
  datePickerFieldVariants,
  DatePickerFieldVariants,
  provideHostDirectionality,
} from './date-picker-field';
import { CalendarView, DateFilter } from './date-utils';

let nextId = 0;

/** Accepts `null` for no limit, e.g. from optional signals. */
function toOptionalDate(date: unknown): Date | undefined {
  return date instanceof Date ? date : undefined;
}

/**
 * A text field for a date, a time, both, a month or a year, with a popup to
 * pick it: a calendar and/or hour and minute fields. Typed text is parsed in
 * the format of the locale, e.g. `27.10.2026` in German; text that is no valid
 * date is reported as a `parse` error to the bound form field.
 *
 * Keyboard: Alt+ArrowDown in the field opens the popup, Escape closes it and
 * returns to the field; see {@link DatePickerCalendar} for the calendar.
 *
 * @example
 * <vx-date-picker id="issueDate" [formField]="form.issueDate" />
 * <vx-date-picker mode="month" [(value)]="month" />
 */
@Component({
  selector: 'vx-date-picker',
  imports: [
    Button,
    CdkConnectedOverlay,
    CdkTrapFocus,
    DatePickerCalendar,
    Icon,
    TranslocoPipe,
  ],
  templateUrl: './date-picker.html',
  providers: [
    { provide: FormFieldControl, useExisting: DatePicker },
    provideHostDirectionality(),
  ],
  host: {
    class: 'block',
    '[attr.id]': 'null',
    '[attr.aria-label]': 'null',
  },
})
export class DatePicker
  extends FormFieldControl
  implements FormValueControl<Date | null>
{
  private readonly localeService = inject(TranslocoLocaleService);
  private readonly inputElement =
    viewChild.required<ElementRef<HTMLInputElement>>('input');
  private readonly toggleElement =
    viewChild.required<ElementRef<HTMLButtonElement>>('toggleButton');
  private readonly calendar = viewChild(DatePickerCalendar);
  private readonly hoursElement =
    viewChild<ElementRef<HTMLInputElement>>('hoursInput');

  private readonly appLocale = toSignal(this.localeService.localeChanges$, {
    initialValue: this.localeService.getLocale(),
  });

  readonly value = model<Date | null>(null);
  readonly mode = input<DatePickerMode>('date');
  readonly min = input<Date | undefined, unknown>(undefined, {
    transform: toOptionalDate,
  });
  readonly max = input<Date | undefined, unknown>(undefined, {
    transform: toOptionalDate,
  });
  /** Disables the days for which it returns `false`. */
  readonly dateFilter = input<DateFilter | null>(null);
  /** The date the calendar shows when nothing is picked; today by default. */
  readonly startAt = input<Date | null>(null);
  /** The format of the locale (e.g. `DD.MM.YYYY`) by default. */
  readonly placeholder = input<string>();
  /** Locale of the format and the names; the app locale by default. */
  readonly locale = input<string | null>(null);
  readonly firstDayOfWeek = input<number | null>(null);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly id = input<string>();
  readonly ariaLabel = input<string>();
  readonly size = input<DatePickerFieldVariants['size']>('default');
  readonly expanded = model(false);

  readonly touch = output<void>();

  protected readonly popupId = `vx-date-picker-popup-${nextId++}`;
  protected readonly inputClass = DATE_PICKER_INPUT_CLASS;
  protected readonly popupClass = DATE_PICKER_POPUP_CLASS;
  protected readonly positions = DATE_PICKER_POSITIONS;
  protected readonly timeInputClass = inputVariants({ size: 'sm' });

  protected readonly resolvedLocale = computed(
    () => this.locale() || this.appLocale()
  );

  /** The text of the field, parsed into `value` while typing. */
  protected readonly text = transformedValue(this.value, {
    parse: (text: string) => {
      const date = parseDate(
        text,
        this.mode(),
        this.resolvedLocale(),
        untracked(this.value)
      );
      return date === undefined
        ? { error: { kind: 'parse' } }
        : { value: date };
    },
    format: (date: Date | null) =>
      formatDate(date, this.mode(), this.resolvedLocale()),
  });

  protected readonly hasDate = computed(() => modeHasDate(this.mode()));
  protected readonly hasTime = computed(() => modeHasTime(this.mode()));
  protected readonly pickView = computed<CalendarView>(() =>
    this.mode() === 'month' ? 'month' : this.mode() === 'year' ? 'year' : 'day'
  );

  protected readonly shownPlaceholder = computed(
    () =>
      this.placeholder() ?? formatPattern(this.mode(), this.resolvedLocale())
  );

  protected readonly interactive = computed(
    () => !this.disabled() && !this.readonly()
  );

  protected readonly showInvalid = computed(
    () => this.errorState() || this.text.parseErrors().length > 0
  );

  protected readonly fieldClass = computed(() =>
    datePickerFieldVariants({ size: this.size() })
  );

  protected readonly toggleLabel = computed(() =>
    this.hasDate() ? 'datePicker.openCalendar' : 'datePicker.openTime'
  );

  /** Whether the hours go from 1 to 12 with AM and PM, as in `en-US`. */
  protected readonly twelveHours = computed(() =>
    usesTwelveHours(this.resolvedLocale())
  );
  protected readonly periods = computed(() =>
    dayPeriods(this.resolvedLocale())
  );
  protected readonly pm = computed(() => (this.value()?.getHours() ?? 0) >= 12);
  protected readonly hours = computed(() => {
    const hours = this.value()?.getHours();
    if (hours === undefined) {
      return null;
    }
    return this.twelveHours() ? hours % 12 || 12 : hours;
  });
  protected readonly minutes = computed(
    () => this.value()?.getMinutes() ?? null
  );

  constructor() {
    super();
    // focus the calendar or the hours when the popup opens
    afterRenderEffect(() => {
      if (this.expanded()) {
        untracked(() => {
          const calendar = this.calendar();
          if (calendar) {
            calendar.focusActiveCell();
          } else {
            this.hoursElement()?.nativeElement.focus();
          }
        });
      }
    });
  }

  /** Focuses the field, e.g. for `focusFirstInvalidField`. */
  focus(options?: FocusOptions) {
    this.inputElement().nativeElement.focus(options);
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

  protected toggle() {
    if (this.expanded()) {
      this.close();
    } else {
      this.open();
    }
  }

  protected onInput(event: Event) {
    this.text.set((event.target as HTMLInputElement).value);
  }

  protected onBlur() {
    // show a valid date in the format of the locale, e.g. `07.10.2026` for
    // `7.10.26`; untouched text stays, so the value is not written again
    const formatted = formatDate(
      this.value(),
      this.mode(),
      this.resolvedLocale()
    );
    if (this.text.parseErrors().length === 0 && this.text() !== formatted) {
      this.text.set(formatted);
    }
    if (!this.expanded()) {
      this.touch.emit();
    }
  }

  /** Takes the day from the calendar and keeps the time of the value. */
  protected onDatePick(date: Date | null) {
    if (!date) {
      return;
    }
    const current = this.value();
    const next = new Date(date);
    if (this.hasTime() && current) {
      next.setHours(current.getHours(), current.getMinutes());
    }
    this.value.set(next);
  }

  protected onSelectionDone() {
    if (!this.hasTime()) {
      this.close(true);
    }
  }

  protected onTimeInput(part: 'hours' | 'minutes', event: Event) {
    const number = (event.target as HTMLInputElement).valueAsNumber;
    const twelveHours = part === 'hours' && this.twelveHours();
    const [first, last] = twelveHours
      ? [1, 12]
      : [0, part === 'hours' ? 23 : 59];
    if (!Number.isInteger(number) || number < first || number > last) {
      return;
    }
    this.updateTime(date => {
      if (part === 'minutes') {
        date.setMinutes(number);
      } else {
        // 12 AM is midnight and 12 PM noon
        date.setHours(
          twelveHours ? (number % 12) + (this.pm() ? 12 : 0) : number
        );
      }
    });
  }

  protected setPm(pm: boolean) {
    this.updateTime(date => {
      const hours = date.getHours();
      if (pm !== hours >= 12) {
        date.setHours(hours + (pm ? 12 : -12));
      }
    });
  }

  /** Changes the time of the value, or of the start day at midnight. */
  private updateTime(change: (date: Date) => void) {
    const current = this.value();
    const next = new Date(current ?? this.startAt() ?? new Date());
    if (!current) {
      next.setHours(0, 0, 0, 0);
    }
    change(next);
    next.setSeconds(0, 0);
    this.value.set(next);
  }
}
