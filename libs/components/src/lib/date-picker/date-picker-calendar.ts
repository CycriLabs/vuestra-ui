import {
  afterRenderEffect,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  linkedSignal,
  model,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslocoPipe } from '@eam-js/core/i18n';
import { TranslocoLocaleService } from '@eam-js/core/l10n';
import { Button } from '../button';
import { calendarWeeks, firstDayOfWeek } from '../calendar/utils';
import { Icon } from '../icon';
import {
  CalendarCell,
  cellKey,
  CellContext,
  createCell,
  COARSER_VIEW,
  FINER_VIEW,
  periodEdge,
  periodLabel,
  periodStep,
  rowEdge,
  step,
  viewDates,
} from './date-picker-calendar-cells';
import {
  CalendarView,
  clampDate,
  DateFilter,
  DateRange,
  PERIOD_COLUMNS,
  startOfDay,
} from './date-utils';

let nextId = 0;

/**
 * The calendar of the date picker: a grid of the days of a month, the months
 * of a year or a page of years, with keyboard navigation following the WAI-ARIA
 * date picker dialog pattern. Picks a single date (in the view given by
 * `pickView`) or a range of days.
 *
 * Keyboard: arrow keys move by day and week (month/year: by one and by a row),
 * Home/End to the start/end of the week (row), PageUp/PageDown by month (day
 * view) or year (month view) or page (year view), with Shift by year (decade,
 * ten pages); Enter and Space pick the focused cell.
 *
 * @example
 * <vx-date-picker-calendar [(selected)]="date" (selectionDone)="close()" />
 * <vx-date-picker-calendar selectionMode="range" [(range)]="range" />
 */
@Component({
  selector: 'vx-date-picker-calendar',
  imports: [Button, Icon, TranslocoPipe],
  templateUrl: './date-picker-calendar.html',
  host: {
    class: 'block select-none',
    '(mouseleave)': 'hovered.set(null)',
  },
})
export class DatePickerCalendar {
  private readonly localeService = inject(TranslocoLocaleService);
  private readonly grid = viewChild.required<ElementRef<HTMLElement>>('grid');

  private readonly appLocale = toSignal(this.localeService.localeChanges$, {
    initialValue: this.localeService.getLocale(),
  });

  /** Pick a single date or a range of days. */
  readonly selectionMode = input<'single' | 'range'>('single');
  /**
   * The view in which a single date is picked: `day` for dates, `month` and
   * `year` to pick the first day of a month or year. Coarser views drill down
   * to it. Ranges are always picked in the day view.
   */
  readonly pickView = input<CalendarView>('day');
  /** The picked date in the single selection mode. */
  readonly selected = model<Date | null>(null);
  /** The picked range in the range selection mode. */
  readonly range = model<DateRange | null>(null);
  readonly min = input<Date | null>(null);
  readonly max = input<Date | null>(null);
  /** Disables the days for which it returns `false`. */
  readonly dateFilter = input<DateFilter | null>(null);
  /** The date to show when nothing is picked; today by default. */
  readonly startAt = input<Date | null>(null);
  /** Locale of the names and the first weekday; the app locale by default. */
  readonly locale = input<string | null>(null);
  /**
   * First day of the week, 1 (Monday) to 7 (Sunday); taken from the locale by
   * default.
   */
  readonly firstDayOfWeek = input<number | null>(null);
  /** The current day; set it to show another day as today, e.g. in tests. */
  readonly today = input<Date | null>(null);

  /** A single date or the end of a range was picked. */
  readonly selectionDone = output<void>();

  protected readonly periodId = `vx-date-picker-calendar-${nextId++}`;
  protected readonly hovered = signal<Date | null>(null);

  /** The view shown, starting with the one in which dates are picked. */
  readonly view = linkedSignal<CalendarView>(() =>
    this.selectionMode() === 'range' ? 'day' : this.pickView()
  );

  /** The focusable cell; keyboard navigation moves it. */
  readonly activeDate = linkedSignal<Date>(() =>
    clampDate(
      startOfDay(
        (this.selectionMode() === 'range'
          ? (this.range()?.end ?? this.range()?.start)
          : this.selected()) ??
          this.startAt() ??
          this.currentDay()
      ),
      this.min(),
      this.max()
    )
  );

  /** Incremented to move the focus to the active cell after rendering. */
  private readonly focusRequest = signal(0);

  private readonly resolvedLocale = computed(
    () => this.locale() || this.appLocale()
  );
  private readonly firstDay = computed(
    () => this.firstDayOfWeek() ?? firstDayOfWeek(this.resolvedLocale())
  );
  private readonly currentDay = computed(() =>
    startOfDay(this.today() ?? new Date())
  );

  protected readonly coarserView = computed(() => COARSER_VIEW[this.view()]);

  protected readonly periodButtonLabel = computed(() =>
    this.view() === 'day'
      ? 'datePicker.chooseMonth'
      : this.view() === 'month'
        ? 'datePicker.chooseYear'
        : ''
  );

  protected readonly periodLabel = computed(() =>
    periodLabel(this.view(), this.activeDate(), this.resolvedLocale())
  );

  protected readonly weekdays = computed(() => {
    const short = new Intl.DateTimeFormat(this.resolvedLocale(), {
      weekday: 'short',
    });
    const long = new Intl.DateTimeFormat(this.resolvedLocale(), {
      weekday: 'long',
    });
    return calendarWeeks(this.activeDate(), this.firstDay())[0].map(day => ({
      short: short.format(day),
      long: long.format(day),
    }));
  });

  protected readonly activeKey = computed(() =>
    cellKey(this.activeDate(), this.view())
  );

  protected readonly rows = computed<CalendarCell[][]>(() => {
    const view = this.view();
    const active = this.activeDate();
    const context: CellContext = {
      view,
      active,
      today: this.currentDay(),
      selected:
        this.selectionMode() === 'range'
          ? [this.range()?.start, this.range()?.end]
          : [this.selected()],
      range: this.shownRange(),
      min: this.min(),
      max: this.max(),
      dateFilter: this.dateFilter(),
      formats: this.formats(),
    };
    return viewDates(view, active, this.firstDay()).map(row =>
      row.map(date => createCell(date, context))
    );
  });

  private readonly formats = computed(() => {
    const locale = this.resolvedLocale();
    return {
      day: new Intl.DateTimeFormat(locale, { dateStyle: 'full' }),
      month: new Intl.DateTimeFormat(locale, {
        month: 'long',
        year: 'numeric',
      }),
      monthShort: new Intl.DateTimeFormat(locale, { month: 'short' }),
      year: new Intl.DateTimeFormat(locale, { year: 'numeric' }),
    };
  });

  /** The range including the preview of its end while picking it. */
  private readonly shownRange = computed<DateRange | null>(() => {
    if (this.selectionMode() !== 'range') {
      return null;
    }
    const range = this.range();
    if (!range?.start || range.end) {
      return range;
    }
    const preview = this.hovered() ?? this.activeDate();
    return preview >= range.start
      ? { start: range.start, end: preview }
      : { start: range.start, end: null };
  });

  constructor() {
    afterRenderEffect(() => {
      if (this.focusRequest() > 0) {
        untracked(() =>
          this.grid()
            .nativeElement.querySelector<HTMLElement>('[tabindex="0"]')
            ?.focus()
        );
      }
    });
  }

  /** Moves the focus to the active cell, e.g. when the popup opens. */
  focusActiveCell() {
    this.focusRequest.update(count => count + 1);
  }

  protected canMove(direction: 1 | -1): boolean {
    const view = this.view();
    const target = periodStep(this.view(), this.activeDate(), direction);
    const edge = periodEdge(view, target, direction);
    const min = this.min();
    const max = this.max();
    return direction < 0
      ? !min || edge >= startOfDay(min)
      : !max || edge <= max;
  }

  protected move(direction: 1 | -1) {
    this.activeDate.set(
      clampDate(
        periodStep(this.view(), this.activeDate(), direction),
        this.min(),
        this.max()
      )
    );
  }

  protected showCoarserView() {
    const coarser = this.coarserView();
    if (coarser) {
      this.view.set(coarser);
      this.focusActiveCell();
    }
  }

  protected pick(cell: CalendarCell) {
    if (cell.disabled) {
      return;
    }
    const view = this.view();
    this.activeDate.set(clampDate(cell.date, this.min(), this.max()));
    const target = this.selectionMode() === 'range' ? 'day' : this.pickView();
    const finer = FINER_VIEW[view];
    if (view !== target && finer) {
      this.view.set(finer);
      this.focusActiveCell();
      return;
    }

    if (this.selectionMode() === 'single') {
      this.selected.set(cell.date);
      this.selectionDone.emit();
      return;
    }

    const range = this.range();
    if (!range?.start || range.end || cell.date < range.start) {
      this.range.set({ start: cell.date, end: null });
    } else {
      this.range.set({ start: range.start, end: cell.date });
      this.selectionDone.emit();
    }
  }

  protected onKeydown(event: KeyboardEvent) {
    const active = this.activeDate();
    const view = this.view();
    let next: Date;
    switch (event.key) {
      case 'ArrowLeft':
        next = step(view, active, -1);
        break;
      case 'ArrowRight':
        next = step(view, active, 1);
        break;
      case 'ArrowUp':
        next = step(view, active, view === 'day' ? -7 : -PERIOD_COLUMNS);
        break;
      case 'ArrowDown':
        next = step(view, active, view === 'day' ? 7 : PERIOD_COLUMNS);
        break;
      case 'Home':
      case 'End':
        next = rowEdge(
          view,
          this.rows(),
          active,
          event.key === 'Home' ? -1 : 1
        );
        break;
      case 'PageUp':
      case 'PageDown': {
        const direction = event.key === 'PageUp' ? -1 : 1;
        // with Shift: a year in the day view, ten periods in the others
        const factor = event.shiftKey ? (view === 'day' ? 12 : 10) : 1;
        next = periodStep(view, active, direction * factor);
        break;
      }
      case 'Enter':
      case ' ': {
        event.preventDefault();
        const cell = this.rows()
          .flat()
          .find(candidate => candidate.key === this.activeKey());
        if (cell) {
          this.pick(cell);
        }
        return;
      }
      default:
        return;
    }
    event.preventDefault();
    this.activeDate.set(clampDate(next, this.min(), this.max()));
    this.focusActiveCell();
  }
}
