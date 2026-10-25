import { computed, Injectable, signal } from '@angular/core';
import {
  DividendAmountMode,
  DividendReportDto,
  DividendSyncDto,
} from '@eam-js/finances/api';
import { linkedQueryParam } from '@eam-js/utilities/inject';
import { mockDividendReport, mockDividendSync } from './dividends-mock';

/** Duration of a mocked dividend synchronization. */
const MOCK_SYNC_DURATION = 1_500;

/**
 * State of the dividends page: the report of the selected year, the amount
 * mode, the selected month and the dividend synchronization. Serves mock data
 * until it is attached to the API.
 */
@Injectable()
export class DividendsStore {
  private readonly currentYear = new Date().getFullYear();

  private readonly yearParam = linkedQueryParam<number | null>('year', {
    parse: value => (value ? Number(value) : null),
  });

  /** The selected year; the current year by default. */
  readonly year = computed(() => this.yearParam() || this.currentYear);
  readonly mode = signal<DividendAmountMode>('net');
  /** Month the payments are shown of, e.g. `2026-09`; all if not set. */
  readonly month = signal<string | null>(null);

  readonly report = computed<DividendReportDto | undefined>(() =>
    mockDividendReport(this.year())
  );
  readonly loading = signal(false);
  /** Whether a previous report is shown while the selected one is loaded. */
  readonly stale = signal(false);
  readonly error = signal<string | null>(null);

  /** The running or last dividend synchronization; `null` before the first. */
  readonly sync = signal<DividendSyncDto | null>(null);
  readonly synchronizing = computed(() => this.sync()?.status === 'RUNNING');

  setYear(year: number) {
    this.month.set(null);
    this.yearParam.set(year === this.currentYear ? null : year);
  }

  selectMonth(month: string | null) {
    this.month.set(month === this.month() ? null : month);
  }

  synchronize() {
    if (this.synchronizing()) {
      return;
    }
    const startedAt = new Date();
    this.sync.set(mockDividendSync('RUNNING', startedAt));
    setTimeout(
      () => this.sync.set(mockDividendSync('PARTIALLY_FAILED', startedAt)),
      MOCK_SYNC_DURATION
    );
  }

  reload() {
    // the mock data never changes
  }
}
