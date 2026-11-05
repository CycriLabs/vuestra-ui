import {
  computed,
  effect,
  inject,
  Injectable,
  signal,
  untracked,
} from '@angular/core';
import { ToastService } from '@vuestra/components/toast';
import {
  ApiError,
  injectMutation,
  injectQuery,
  QueryClient,
} from '@vuestra/core/http';
import { TranslocoService } from '@vuestra/core/i18n';
import {
  DividendAmountMode,
  DividendReportDto,
  DividendReportParams,
  DividendSyncDto,
} from '@vuestra/finances/api';
import {
  DIVIDENDS_KEYS,
  DividendsApiService,
  REPORTS_KEYS,
  ReportsApiService,
} from '@vuestra/finances/data-access';
import { linkedQueryParam } from '@vuestra/utilities/inject';
import { lastValueFrom } from 'rxjs';

const I18N = 'finances.sec-dividends';

/** Interval to read the status of a running dividend synchronization. */
export const DIVIDEND_SYNC_RUNNING_INTERVAL = 2_000;

/** Message of an error of the report or the synchronization. */
export function dividendErrorMessage(
  error: ApiError,
  translate: (key: string, params?: Record<string, unknown>) => string
): string {
  switch (error.status) {
    // e.g. no exchange rate to the report currency
    case 400:
      return translate(`${I18N}.errors.invalid`, { error: error.message });
    // no dividend data provider configured or reachable
    case 503:
      return translate(`${I18N}.errors.unavailable`, { error: error.message });
    case 409:
      return translate(`${I18N}.errors.sync-running`);
    default:
      return translate(`${I18N}.errors.load`, { error: error.message });
  }
}

/**
 * State of the dividends page: the report of the selected year, the amount
 * mode, the selected month and the dividend synchronization. A started
 * synchronization is followed until it finished; then the report is read
 * again.
 */
@Injectable()
export class DividendsStore {
  private readonly queryClient = inject(QueryClient);
  private readonly toastService = inject(ToastService);
  private readonly transloco = inject(TranslocoService);
  private readonly reportsService = inject(ReportsApiService);
  private readonly dividendsService = inject(DividendsApiService);

  private readonly currentYear = new Date().getFullYear();

  private readonly yearParam = linkedQueryParam<number | null>('year', {
    parse: value => (value ? Number(value) : null),
  });

  /** The selected year; the current year by default. */
  readonly year = computed(() => this.yearParam() || this.currentYear);
  readonly mode = signal<DividendAmountMode>('net');
  /** Month the payments are shown of, e.g. `2026-09`; all if not set. */
  readonly month = signal<string | null>(null);

  private readonly params = computed<DividendReportParams>(() => ({
    year: this.year(),
  }));

  private readonly reportQuery = injectQuery(() => ({
    queryKey: REPORTS_KEYS.dividends(this.params()),
    queryFn: () => lastValueFrom(this.reportsService.dividends(this.params())),
    placeholderData: (previous: DividendReportDto | undefined) => previous,
  }));

  readonly report = computed(() => this.reportQuery.data());
  readonly loading = computed(() => this.reportQuery.isPending());
  /** Whether a previous report is shown while the selected one is loaded. */
  readonly stale = computed(() => this.reportQuery.isPlaceholderData());
  readonly error = computed(() => {
    const error = this.reportQuery.error();
    return error ? this.message(error) : null;
  });

  /**
   * The running or last dividend synchronization; `null` before the first.
   * Read again only while a run is running and its status could be read.
   */
  private readonly syncQuery = injectQuery(() => ({
    queryKey: DIVIDENDS_KEYS.sync(),
    queryFn: () => lastValueFrom(this.dividendsService.syncStatus()),
    refetchInterval: (query: {
      state: { data?: DividendSyncDto | null; status: string };
    }) =>
      query.state.status !== 'error' && query.state.data?.status === 'RUNNING'
        ? DIVIDEND_SYNC_RUNNING_INTERVAL
        : false,
  }));

  readonly sync = computed(() => this.syncQuery.data() ?? null);

  private readonly syncMutation = injectMutation(() => ({
    mutationFn: () => lastValueFrom(this.dividendsService.sync()),
    onSuccess: (run: DividendSyncDto) => this.syncStarted(run),
    // the shown report is kept
    onError: (error: ApiError) =>
      this.toastService.error({
        title: `${I18N}.errors.sync-start`,
        message: this.message(error),
      }),
  }));

  readonly synchronizing = computed(
    () =>
      this.syncMutation.isPending() ||
      (!this.syncQuery.isError() && this.sync()?.status === 'RUNNING')
  );

  /** Start of the run that was started here or seen running. */
  private followed: number | null = null;

  constructor() {
    effect(() => {
      if (!this.syncQuery.isSuccess()) {
        return;
      }
      const run = this.sync();
      untracked(() => {
        if (run?.status === 'RUNNING') {
          this.followed = Date.parse(run.startedAt);
        } else if (run && Date.parse(run.startedAt) === this.followed) {
          this.followed = null;
          this.syncFinished(run);
        }
      });
    });
  }

  setYear(year: number) {
    this.month.set(null);
    this.yearParam.set(year === this.currentYear ? null : year);
  }

  selectMonth(month: string | null) {
    this.month.set(month === this.month() ? null : month);
  }

  synchronize() {
    if (!this.synchronizing()) {
      this.syncMutation.mutate();
    }
  }

  reload() {
    this.queryClient.invalidateQueries({
      queryKey: [...REPORTS_KEYS.all(), 'dividends'],
    });
    this.queryClient.invalidateQueries({ queryKey: DIVIDENDS_KEYS.sync() });
  }

  private message(error: ApiError): string {
    return dividendErrorMessage(error, (key, params) =>
      this.transloco.translate(key, params)
    );
  }

  /** Shows a just started run and reads its status again. */
  private syncStarted(run: DividendSyncDto) {
    this.followed = Date.parse(run.startedAt);
    this.queryClient.setQueryData(DIVIDENDS_KEYS.sync(), run);
    // the run may be over already
    this.queryClient.invalidateQueries({ queryKey: DIVIDENDS_KEYS.sync() });
  }

  private syncFinished(run: DividendSyncDto) {
    // even a failed run may have stored dividends before its failure
    this.queryClient.invalidateQueries({
      queryKey: [...REPORTS_KEYS.all(), 'dividends'],
    });
    const toast = {
      title: `${I18N}.sync-statuses.${run.status}`,
      message: `${I18N}.sync-toast`,
      params: {
        succeeded: run.succeeded,
        skipped: run.skipped,
        failed: run.failed,
      },
    };
    if (run.status === 'SUCCEEDED') {
      this.toastService.success(toast);
    } else {
      this.toastService.error({
        ...toast,
        message: run.error ? `${I18N}.sync-error` : `${I18N}.sync-failures`,
        params: {
          ...toast.params,
          error: run.error ?? '',
          failures: run.failures
            .map(
              failure =>
                `${failure.ticker ?? failure.securityId}: ${failure.message}`
            )
            .join('; '),
        },
      });
    }
  }
}
