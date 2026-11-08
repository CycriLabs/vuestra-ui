import { Component, computed, inject, input } from '@angular/core';
import { CardImports } from '@vuestra/components/card';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { injectLocale, TranslocoLocaleService } from '@vuestra/core/l10n';
import {
  PresenceReportDto,
  PresenceReportEntryDto,
} from '@vuestra/persons/api';
import { isWeekend, parseISO } from 'date-fns';
import { personName } from '../desk-booking/desk-booking-model';
import { rangeLabel } from '../desk-booking/room-timeline-model';
import { datesOf, presenceRows } from './desk-analytics-model';

/**
 * Who booked a desk on which day of the range: a row per person, a column per
 * day with the booked half days, floor plan and desk in the tooltip.
 */
@Component({
  selector: 'desk-presence-report',
  imports: [CardImports, TranslocoDirective],
  template: `
    <vx-card
      *transloco="let t; prefix: 'persons.deskAnalytics.presence'"
      class="py-0"
    >
      @if (rows().length) {
        <div class="overflow-x-auto">
          <table
            class="w-full border-collapse text-sm"
            [attr.aria-label]="t('title')"
          >
            <thead>
              <tr class="border-b">
                <th
                  class="bg-card sticky left-0 z-10 px-3 py-2 text-start font-medium"
                  scope="col"
                >
                  {{ t('person') }}
                </th>
                <th class="px-2 py-2 text-end font-medium" scope="col">
                  {{ rooms() ? t('hours') : t('halfDays') }}
                </th>
                @for (day of days(); track day.date) {
                  <th
                    class="min-w-10 px-1 py-2 text-center text-xs font-normal"
                    scope="col"
                    [class.text-muted-foreground]="day.weekend"
                  >
                    <span class="block">{{ day.weekday }}</span>
                    <span class="block tabular-nums">{{ day.label }}</span>
                  </th>
                }
              </tr>
            </thead>
            <tbody>
              @for (row of rows(); track row.personId) {
                <tr class="border-b last:border-0" data-test="presence-row">
                  <th
                    class="bg-card sticky left-0 z-10 px-3 py-1.5 text-start font-medium whitespace-nowrap"
                    scope="row"
                  >
                    {{ row.name }}
                  </th>
                  <td class="px-2 py-1.5 text-end tabular-nums">
                    {{ rooms() ? hours(row.hours) : row.slots }}
                  </td>
                  @for (day of days(); track day.date) {
                    <td
                      class="px-1 py-1.5 text-center text-xs"
                      [class.bg-muted]="day.weekend"
                    >
                      @for (entry of row.byDate.get(day.date); track $index) {
                        <span
                          class="bg-primary/15 text-primary block rounded px-1"
                          data-test="presence-entry"
                          [attr.title]="describe(entry)"
                        >
                          {{
                            entry.startTime
                              ? range(entry)
                              : t('slotShort.' + entry.slot)
                          }}
                        </span>
                      }
                    </td>
                  }
                </tr>
              }
            </tbody>
          </table>
        </div>
      } @else {
        <p class="text-muted-foreground p-6 text-center text-sm">
          {{ t('empty') }}
        </p>
      }
    </vx-card>
  `,
})
export class DeskPresenceReport {
  private readonly localeService = inject(TranslocoLocaleService);
  private readonly locale = injectLocale();

  readonly report = input.required<PresenceReportDto>();
  /** Meeting room bookings show their time range and count hours. */
  readonly rooms = input(false);

  protected readonly rows = computed(() =>
    presenceRows(this.report(), personName)
  );
  protected readonly days = computed(() =>
    datesOf(this.report().from, this.report().to).map(date => {
      const day = parseISO(date);
      return {
        date,
        weekend: isWeekend(day),
        weekday: this.localeService.localizeDate(day, this.locale(), {
          weekday: 'short',
        }),
        label: this.localeService.localizeDate(day, this.locale(), {
          day: 'numeric',
          month: 'numeric',
        }),
      };
    })
  );

  /** E.g. "09:00–10:30". */
  protected range(entry: PresenceReportEntryDto): string {
    return rangeLabel(entry.startTime, entry.endTime);
  }

  /** E.g. "2.5". */
  protected hours(hours: number): string {
    return this.localeService.localizeNumber(hours, 'decimal', this.locale(), {
      maximumFractionDigits: 2,
    });
  }

  /** E.g. "HQ office · A-1". */
  protected describe(entry: PresenceReportEntryDto): string {
    return `${entry.floorPlanName} · ${entry.deskNumber}`;
  }
}
