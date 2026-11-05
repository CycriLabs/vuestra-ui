import { NgTemplateOutlet } from '@angular/common';
import {
  Component,
  computed,
  contentChild,
  Directive,
  inject,
  input,
  model,
  output,
  TemplateRef,
} from '@angular/core';
import { injectLocale } from '@vuestra/core/l10n';
import { Button } from '../button';
import { Icon } from '../icon';
import { calendarWeeks, firstDayOfWeek, isoDate, startOfMonth } from './utils';

/** Context of the per-day content template of the calendar. */
export interface CalendarDayContext {
  /** The day at midnight local time. */
  $implicit: Date;
  /** The day as ISO 8601 date, e.g. `2026-10-26`. */
  date: string;
  /** Whether the day belongs to the shown month. */
  inMonth: boolean;
  today: boolean;
  selected: boolean;
}

/**
 * Content of a day of the {@link Calendar}, e.g. the entries of the day. The
 * content is not interactive: a click on it selects the day.
 *
 * @example
 * <vx-calendar>
 *   <div *vxCalendarDay="let day; date as date">{{ entries[date] }}</div>
 * </vx-calendar>
 */
@Directive({ selector: '[vxCalendarDay]' })
export class CalendarDay {
  readonly template = inject<TemplateRef<CalendarDayContext>>(TemplateRef);

  static ngTemplateContextGuard(
    _directive: CalendarDay,
    _context: unknown
  ): _context is CalendarDayContext {
    return true;
  }
}

/**
 * Month grid with a row per week, starting with the first day of the week of
 * the locale, and navigation to the previous, next and current month. Days
 * outside the month and today are highlighted; features render their entries
 * per day with a {@link CalendarDay} template.
 *
 * @example
 * <vx-calendar [(month)]="month" (daySelect)="select($event)">
 *   <ng-template let-day vxCalendarDay>…</ng-template>
 * </vx-calendar>
 */
@Component({
  selector: 'vx-calendar',
  imports: [Button, Icon, NgTemplateOutlet],
  template: `
    <div class="mb-3 flex flex-wrap items-center gap-2">
      <h2
        aria-live="polite"
        class="grow text-lg font-semibold"
        data-test="title"
      >
        {{ title() }}
      </h2>
      <button
        data-test="today"
        size="sm"
        variant="outline"
        vx-button
        (click)="showToday()"
      >
        {{ todayLabel() }}
      </button>
      <button
        data-test="previous"
        size="icon-s"
        variant="none"
        vx-button
        [attr.aria-label]="previousLabel()"
        (click)="move(-1)"
      >
        <vx-icon>chevron_left</vx-icon>
      </button>
      <button
        data-test="next"
        size="icon-s"
        variant="none"
        vx-button
        [attr.aria-label]="nextLabel()"
        (click)="move(1)"
      >
        <vx-icon>chevron_right</vx-icon>
      </button>
    </div>

    <div
      class="overflow-hidden rounded-(--calendar-radius) border border-(--calendar-border)"
      role="grid"
      [attr.aria-label]="title()"
    >
      <div
        class="grid grid-cols-7 border-b border-(--calendar-border) bg-(--calendar-header-background)"
        role="row"
      >
        @for (weekday of weekdays(); track weekday.long) {
          <div
            class="text-muted-foreground px-2 py-1.5 text-center text-xs font-medium"
            data-test="weekday"
            role="columnheader"
            [attr.aria-label]="weekday.long"
          >
            {{ weekday.short }}
          </div>
        }
      </div>
      @for (week of weeks(); track week[0].date) {
        <div
          class="grid grid-cols-7 border-(--calendar-border) not-last:border-b"
          data-test="week"
          role="row"
        >
          @for (day of week; track day.date) {
            <div
              class="relative flex min-h-16 min-w-0 flex-col gap-1 border-(--calendar-border) p-1 not-last:border-r aria-selected:bg-(--calendar-day-selected-background) sm:min-h-24"
              data-test="day"
              role="gridcell"
              [attr.aria-selected]="day.selected"
              [attr.data-date]="day.date"
              [class.text-muted-foreground]="!day.inMonth"
            >
              <!-- covers the cell, so that a click anywhere selects the day -->
              <button
                class="absolute inset-0 cursor-pointer hover:bg-(--calendar-day-hover-background) focus-visible:ring-2 focus-visible:ring-(--calendar-focus-ring) focus-visible:outline-none focus-visible:ring-inset"
                type="button"
                [attr.aria-current]="day.today ? 'date' : null"
                [attr.aria-label]="dayLabel(day.$implicit)"
                [attr.aria-pressed]="day.selected"
                (click)="select(day.$implicit)"
              ></button>
              <span
                aria-hidden="true"
                class="pointer-events-none relative flex size-7 shrink-0 items-center justify-center self-end rounded-full text-sm tabular-nums data-today:bg-(--calendar-today-background) data-today:font-semibold data-today:text-(--calendar-today-foreground) sm:self-start"
                data-test="day-number"
                [attr.data-today]="day.today || null"
              >
                {{ day.$implicit.getDate() }}
              </span>
              @if (dayTemplate(); as dayTemplate) {
                <div class="pointer-events-none relative min-w-0">
                  <ng-container
                    *ngTemplateOutlet="dayTemplate.template; context: day"
                  />
                </div>
              }
            </div>
          }
        </div>
      }
    </div>
  `,
  host: { class: 'vx-calendar block' },
})
export class Calendar {
  private readonly appLocale = injectLocale();

  /** A day of the shown month; the current month by default. */
  readonly month = model<Date>(startOfMonth(new Date()));
  /** The highlighted day, e.g. the one whose entries are shown. */
  readonly selected = model<Date | null>(null);
  /** Locale of the names and the first weekday; the app locale by default. */
  readonly locale = input<string | null>(null);
  /**
   * First day of the week, 1 (Monday) to 7 (Sunday); taken from the locale by
   * default.
   */
  readonly firstDayOfWeek = input<number | null>(null);
  /** The current day; set it to show another day as today, e.g. in tests. */
  readonly today = input<Date | null>(null);
  readonly previousLabel = input('Previous month');
  readonly nextLabel = input('Next month');
  readonly todayLabel = input('Today');

  /** A day was clicked, also one outside the shown month. */
  readonly daySelect = output<Date>();

  protected readonly dayTemplate = contentChild(CalendarDay);

  private readonly resolvedLocale = computed(
    () => this.locale() || this.appLocale()
  );
  private readonly firstDay = computed(
    () => this.firstDayOfWeek() ?? firstDayOfWeek(this.resolvedLocale())
  );
  private readonly shownMonth = computed(() => startOfMonth(this.month()));

  protected readonly title = computed(() =>
    new Intl.DateTimeFormat(this.resolvedLocale(), {
      month: 'long',
      year: 'numeric',
    }).format(this.shownMonth())
  );

  protected readonly weekdays = computed(() => {
    const short = new Intl.DateTimeFormat(this.resolvedLocale(), {
      weekday: 'short',
    });
    const long = new Intl.DateTimeFormat(this.resolvedLocale(), {
      weekday: 'long',
    });
    return this.weeks()[0].map(day => ({
      short: short.format(day.$implicit),
      long: long.format(day.$implicit),
    }));
  });

  protected readonly weeks = computed<CalendarDayContext[][]>(() => {
    const month = this.shownMonth();
    const today = isoDate(this.today() ?? new Date());
    const selected = this.selected();
    const selectedDate = selected ? isoDate(selected) : null;
    return calendarWeeks(month, this.firstDay()).map(week =>
      week.map(day => {
        const date = isoDate(day);
        return {
          $implicit: day,
          date,
          inMonth: day.getMonth() === month.getMonth(),
          today: date === today,
          selected: date === selectedDate,
        };
      })
    );
  });

  private readonly dayFormat = computed(
    () =>
      new Intl.DateTimeFormat(this.resolvedLocale(), {
        dateStyle: 'full',
      })
  );

  protected dayLabel(day: Date): string {
    return this.dayFormat().format(day);
  }

  protected move(months: number) {
    const month = this.shownMonth();
    this.month.set(new Date(month.getFullYear(), month.getMonth() + months, 1));
  }

  protected showToday() {
    this.month.set(startOfMonth(this.today() ?? new Date()));
  }

  protected select(day: Date) {
    this.selected.set(day);
    this.daySelect.emit(day);
  }
}
