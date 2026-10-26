import { Component, computed, inject, input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { TranslocoDatePipe, TranslocoLocaleService } from '@eam-js/core/l10n';
import { EarningsEventDto, EarningsEventStatus } from '@eam-js/finances/api';
import { EarningsEventItem } from './earnings-event-item';
import {
  earningsEventView,
  EarningsEventView,
  localDate,
} from './earnings-event-view';

interface EarningsDayGroup {
  date: Date;
  events: EarningsEventView[];
}

interface EarningsMonthGroup {
  /** First day of the month. */
  month: Date;
  days: EarningsDayGroup[];
}

interface EarningsSection {
  status: EarningsEventStatus;
  months: EarningsMonthGroup[];
}

/**
 * Earnings events grouped by month and day, the reported (historical) events
 * separated from the upcoming ones. Shows per event the security, the
 * announcement timing, the fiscal period, whether the security is watched or
 * owned and the EPS estimate, reported EPS and surprise, and the revenue if
 * the provider tells it; "n/a" for unavailable values.
 */
@Component({
  selector: 'earnings-event-list',
  imports: [EarningsEventItem, TranslocoDatePipe, TranslocoDirective],
  template: `
    <div
      *transloco="let t; prefix: 'finances.sec-earnings.list'"
      class="flex flex-col gap-6"
    >
      @for (section of sections(); track section.status) {
        <section
          [attr.aria-labelledby]="'earnings-' + section.status"
          [attr.data-test]="'section-' + section.status"
        >
          <h2
            class="vx-text-muted-xs mb-2 flex items-center gap-2 font-semibold tracking-wide uppercase after:h-px after:grow after:bg-current after:opacity-20"
            [id]="'earnings-' + section.status"
          >
            {{ t('sections.' + section.status) }}
          </h2>

          @for (group of section.months; track group.month.getTime()) {
            <h3 class="mt-3 mb-1 text-sm font-semibold" data-test="month">
              {{
                group.month | translocoDate: { month: 'long', year: 'numeric' }
              }}
            </h3>
            @for (day of group.days; track day.date.getTime()) {
              <div class="flex gap-3 border-t py-2" data-test="day">
                <span
                  class="vx-text-muted-xs w-12 shrink-0 pt-1 text-center leading-tight"
                >
                  <span class="block text-lg font-semibold">
                    {{ day.date.getDate() }}
                  </span>
                  {{ day.date | translocoDate: { weekday: 'short' } }}
                </span>
                <ul class="flex min-w-0 grow flex-col divide-y">
                  @for (view of day.events; track view.event.id) {
                    <li
                      class="py-2 first:pt-0 last:pb-0"
                      data-test="event"
                      earnings-event-item
                      [view]="view"
                    ></li>
                  }
                </ul>
              </div>
            }
          }
        </section>
      } @empty {
        <p class="vx-text-muted-xs py-4 text-center" data-test="none">
          {{ t('none') }}
        </p>
      }
    </div>
  `,
})
export class EarningsEventList {
  private readonly localeService = inject(TranslocoLocaleService);
  private readonly locale = toSignal(this.localeService.localeChanges$, {
    initialValue: this.localeService.getLocale(),
  });

  /** Events ordered by announcement date. */
  readonly events = input.required<EarningsEventDto[]>();

  /** Reported events first, then the upcoming ones; empty sections left out. */
  protected readonly sections = computed<EarningsSection[]>(() => {
    const locale = this.locale();
    const sections: EarningsSection[] = [];
    for (const status of ['REPORTED', 'UPCOMING'] as const) {
      const events = this.events().filter(event => event.status === status);
      if (events.length) {
        sections.push({
          status,
          months: this.group(
            events.map(event => earningsEventView(event, locale))
          ),
        });
      }
    }
    return sections;
  });

  private group(views: EarningsEventView[]): EarningsMonthGroup[] {
    const months: EarningsMonthGroup[] = [];
    for (const view of views) {
      const date = localDate(view.event.announcementDate);
      let month = months.at(-1);
      if (
        !month ||
        month.month.getFullYear() !== date.getFullYear() ||
        month.month.getMonth() !== date.getMonth()
      ) {
        month = {
          month: new Date(date.getFullYear(), date.getMonth(), 1),
          days: [],
        };
        months.push(month);
      }
      let day = month.days.at(-1);
      if (!day || day.date.getTime() !== date.getTime()) {
        day = { date, events: [] };
        month.days.push(day);
      }
      day.events.push(view);
    }
    return months;
  }
}
