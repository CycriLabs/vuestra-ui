import { computed, Injectable, signal } from '@angular/core';
import { isoDate } from '@eam-js/components/calendar';
import { EarningsCalendarDto, EarningsSyncDto } from '@eam-js/finances/api';
import { mockEarningsCalendar, mockEarningsSync } from './earnings-mock';
import { earningsParams, EarningsView } from './earnings-params';

/** Duration of a mocked earnings synchronization. */
const MOCK_SYNC_DURATION = 1_500;

/**
 * State of the earnings page: the filters, the calendar of the selected range
 * and scope, the selected day of the month view and the earnings
 * synchronization. Serves mock data until it is attached to the API.
 */
@Injectable()
export class EarningsStore {
  private readonly params = earningsParams();

  readonly view = this.params.view;
  readonly scope = this.params.scope;
  readonly period = this.params.period;
  readonly from = this.params.from;
  readonly to = this.params.to;
  readonly month = this.params.month;
  readonly setScope = this.params.setScope;
  readonly setPeriod = this.params.setPeriod;
  readonly setRange = this.params.setRange;
  readonly resetRange = this.params.resetRange;

  /** ISO date of the day selected in the month view. */
  readonly day = signal<string | null>(null);

  private readonly lastSuccessAt = signal<string | null>(
    new Date(Date.now() - 6 * 3_600_000).toISOString().slice(0, 19)
  );

  readonly calendar = computed<EarningsCalendarDto | undefined>(() => {
    const { from, to } = this.params.range();
    return mockEarningsCalendar(from, to, this.scope(), this.lastSuccessAt());
  });
  readonly loading = signal(false);
  /** Whether a previous calendar is shown while the selected one is loaded. */
  readonly stale = signal(false);
  readonly error = signal<string | null>(null);

  /** Events of the calendar of the selected period. */
  readonly events = computed(() => {
    const period = this.period();
    const events = this.calendar()?.events ?? [];
    return period === 'ALL'
      ? events
      : events.filter(event => event.status === period);
  });

  /** Events of the selected day; all if no day is selected. */
  readonly dayEvents = computed(() => {
    const day = this.day();
    return day
      ? this.events().filter(event => event.announcementDate === day)
      : this.events();
  });

  /** The running or last earnings synchronization; `null` before the first. */
  readonly sync = signal<EarningsSyncDto | null>(null);
  readonly synchronizing = computed(() => this.sync()?.status === 'RUNNING');

  setView(view: EarningsView) {
    this.day.set(null);
    this.params.setView(view);
  }

  setMonth(month: Date) {
    this.day.set(null);
    this.params.setMonth(month);
  }

  selectDay(day: Date | null) {
    const date = day ? isoDate(day) : null;
    this.day.set(date === this.day() ? null : date);
  }

  synchronize() {
    if (this.synchronizing()) {
      return;
    }
    const startedAt = new Date();
    this.sync.set(mockEarningsSync('RUNNING', startedAt));
    setTimeout(() => {
      const run = mockEarningsSync('PARTIALLY_FAILED', startedAt);
      this.sync.set(run);
      this.lastSuccessAt.set(run.lastSuccessAt ?? null);
    }, MOCK_SYNC_DURATION);
  }

  reload() {
    // the mock data never changes
  }
}
