import { Component, computed, input, output } from '@angular/core';
import { Calendar, CalendarDay } from '@vuestra/components/calendar';
import { Tag, TagVariant } from '@vuestra/components/tag';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { EarningsEventDto } from '@vuestra/finances/api';

/** Entries shown per day; the others are counted. */
const MAX_ENTRIES = 3;

interface DayEntries {
  events: EarningsEventDto[];
  more: number;
}

/**
 * Earnings events of a month in a calendar, one compact entry per event:
 * upcoming events in blue, reported ones by the sign of their surprise.
 */
@Component({
  selector: 'earnings-month',
  imports: [Calendar, CalendarDay, Tag, TranslocoDirective],
  template: `
    <vx-calendar
      *transloco="let t; prefix: 'finances.sec-earnings.month'"
      [month]="month()"
      [nextLabel]="t('next')"
      [previousLabel]="t('previous')"
      [selected]="selected()"
      [todayLabel]="t('today')"
      (daySelect)="daySelect.emit($event)"
      (monthChange)="monthChange.emit($event)"
    >
      <div
        *vxCalendarDay="let day; date as date"
        class="flex flex-col items-start gap-0.5"
      >
        @if (entries()[date]; as entries) {
          @for (event of entries.events; track event.id) {
            <vx-tag
              class="max-w-full truncate"
              data-test="entry"
              [title]="event.name"
              [variant]="variant(event)"
            >
              {{ event.ticker }}
            </vx-tag>
          }
          @if (entries.more) {
            <span class="text-muted-foreground px-1 text-xs" data-test="more">
              {{ t('more', { count: entries.more }) }}
            </span>
          }
        }
      </div>
    </vx-calendar>
  `,
})
export class EarningsMonth {
  readonly events = input.required<EarningsEventDto[]>();
  /** First day of the shown month. */
  readonly month = input.required<Date>();
  readonly selected = input<Date | null>(null);

  readonly monthChange = output<Date>();
  readonly daySelect = output<Date>();

  /** Entries per ISO date. */
  protected readonly entries = computed(() => {
    const entries: Record<string, DayEntries> = {};
    for (const event of this.events()) {
      const day = (entries[event.announcementDate] ??= {
        events: [],
        more: 0,
      });
      if (day.events.length < MAX_ENTRIES) {
        day.events.push(event);
      } else {
        day.more++;
      }
    }
    return entries;
  });

  protected variant(event: EarningsEventDto): TagVariant {
    if (event.status === 'UPCOMING') {
      return 'info';
    }
    const surprise = event.surprise ?? 0;
    return surprise > 0 ? 'success' : surprise < 0 ? 'error' : 'default';
  }
}
