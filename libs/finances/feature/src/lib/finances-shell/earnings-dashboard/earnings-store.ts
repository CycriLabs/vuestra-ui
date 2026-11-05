import {
  computed,
  effect,
  inject,
  Injectable,
  signal,
  untracked,
} from '@angular/core';
import { isoDate } from '@vuestra/components/calendar';
import { ToastService } from '@vuestra/components/toast';
import {
  ApiError,
  injectMutation,
  injectQuery,
  QueryClient,
} from '@vuestra/core/http';
import { TranslocoService } from '@vuestra/core/i18n';
import {
  EarningsCalendarDto,
  EarningsCalendarParams,
  EarningsSyncDto,
} from '@vuestra/finances/api';
import {
  EARNINGS_KEYS,
  EarningsApiService,
} from '@vuestra/finances/data-access';
import { lastValueFrom } from 'rxjs';
import { earningsParams, EarningsView } from './earnings-params';

const I18N = 'finances.sec-earnings';

/** Interval to read the status of a running earnings synchronization. */
export const EARNINGS_SYNC_RUNNING_INTERVAL = 2_000;

/** Message of an error of the calendar or the synchronization. */
export function earningsErrorMessage(
  error: ApiError,
  translate: (key: string, params?: Record<string, unknown>) => string
): string {
  switch (error.status) {
    // e.g. a range ending before it starts
    case 400:
      return translate(`${I18N}.errors.invalid`, { error: error.message });
    // no earnings data provider configured or reachable
    case 503:
      return translate(`${I18N}.errors.unavailable`, { error: error.message });
    case 409:
      return translate(`${I18N}.errors.sync-running`);
    default:
      return translate(`${I18N}.errors.load`, { error: error.message });
  }
}

/**
 * State of the earnings page: the filters, the calendar of the selected range
 * and scope, the selected day of the month view and the earnings
 * synchronization. A started synchronization is followed until it finished;
 * then the calendar is read again.
 */
@Injectable()
export class EarningsStore {
  private readonly queryClient = inject(QueryClient);
  private readonly toastService = inject(ToastService);
  private readonly transloco = inject(TranslocoService);
  private readonly earningsService = inject(EarningsApiService);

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

  private readonly calendarParams = computed<EarningsCalendarParams>(() => ({
    ...this.params.range(),
    scope: this.scope(),
  }));

  private readonly calendarQuery = injectQuery(() => ({
    queryKey: EARNINGS_KEYS.calendar(this.calendarParams()),
    queryFn: () => {
      const { from, to, scope } = this.calendarParams();
      return lastValueFrom(this.earningsService.calendar(from, to, scope));
    },
    placeholderData: (previous: EarningsCalendarDto | undefined) => previous,
  }));

  readonly calendar = computed(() => this.calendarQuery.data());
  readonly loading = computed(() => this.calendarQuery.isPending());
  /** Whether a previous calendar is shown while the selected one is loaded. */
  readonly stale = computed(() => this.calendarQuery.isPlaceholderData());
  readonly error = computed(() => {
    const error = this.calendarQuery.error();
    return error ? this.message(error) : null;
  });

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

  /**
   * The running or last earnings synchronization; `null` before the first.
   * Read again only while a run is running and its status could be read.
   */
  private readonly syncQuery = injectQuery(() => ({
    queryKey: EARNINGS_KEYS.sync(),
    queryFn: () => lastValueFrom(this.earningsService.syncStatus()),
    refetchInterval: (query: {
      state: { data?: EarningsSyncDto | null; status: string };
    }) =>
      query.state.status !== 'error' && query.state.data?.status === 'RUNNING'
        ? EARNINGS_SYNC_RUNNING_INTERVAL
        : false,
  }));

  readonly sync = computed(() => this.syncQuery.data() ?? null);

  private readonly syncMutation = injectMutation(() => ({
    mutationFn: () => lastValueFrom(this.earningsService.sync()),
    onSuccess: (run: EarningsSyncDto) => this.syncStarted(run),
    // the shown calendar is kept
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
    if (!this.synchronizing()) {
      this.syncMutation.mutate();
    }
  }

  reload() {
    this.queryClient.invalidateQueries({
      queryKey: EARNINGS_KEYS.calendars(),
    });
    this.queryClient.invalidateQueries({ queryKey: EARNINGS_KEYS.sync() });
  }

  private message(error: ApiError): string {
    return earningsErrorMessage(error, (key, params) =>
      this.transloco.translate(key, params)
    );
  }

  /** Shows a just started run and reads its status again. */
  private syncStarted(run: EarningsSyncDto) {
    this.followed = Date.parse(run.startedAt);
    this.queryClient.setQueryData(EARNINGS_KEYS.sync(), run);
    // the run may be over already
    this.queryClient.invalidateQueries({ queryKey: EARNINGS_KEYS.sync() });
  }

  private syncFinished(run: EarningsSyncDto) {
    // even a failed run may have stored earnings before its failure
    this.queryClient.invalidateQueries({
      queryKey: EARNINGS_KEYS.calendars(),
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
