import { Component, computed, input } from '@angular/core';
import { DateTimeDisplayComponent } from '@vuestra/components/date-time-display';
import { TranslocoPipe } from '@vuestra/core/i18n';
import { DateFormatOptions } from '@vuestra/core/l10n';
import { parseDate, relativeDay } from './dates';

/**
 * A date as "Today", "Yesterday" or a short date like "Oct 25" (with the year
 * if it's not the current one), e.g. for when something was updated.
 */
@Component({
  selector: 'relative-date',
  imports: [DateTimeDisplayComponent, TranslocoPipe],
  template: `
    @switch (day()) {
      @case ('today') {
        {{ 'projectLabels.today' | transloco }}
      }
      @case ('yesterday') {
        {{ 'projectLabels.yesterday' | transloco }}
      }
      @default {
        <vx-date-time class="inline" [date]="parsed()" [options]="options()" />
      }
    }
  `,
  host: { class: 'whitespace-nowrap' },
})
export class RelativeDate {
  readonly date = input.required<string | Date>();
  /** Reference point; defaults to the time the component was created. */
  readonly now = input<Date>(new Date());

  protected readonly parsed = computed(() => parseDate(this.date()));
  protected readonly day = computed(() =>
    relativeDay(this.parsed(), this.now())
  );
  protected readonly options = computed<DateFormatOptions>(() =>
    this.parsed().getFullYear() === this.now().getFullYear()
      ? { month: 'short', day: 'numeric' }
      : { month: 'short', day: 'numeric', year: 'numeric' }
  );
}
