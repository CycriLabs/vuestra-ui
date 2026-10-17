import {
  computed,
  effect,
  inject,
  linkedSignal,
  signal,
  untracked,
} from '@angular/core';
import { form, validate } from '@angular/forms/signals';
import { createPayload, SortParameter } from '@eam-js/backend/api';
import { TableState } from '@eam-js/components/table';
import { ToastService } from '@eam-js/components/toast';
import {
  ApiError,
  injectMutation,
  injectQuery,
  keepPreviousData,
  QueryClient,
} from '@eam-js/core/http';
import { TranslocoService } from '@eam-js/core/i18n';
import {
  ExchangeRateDto,
  ExchangeRateQueryParams,
  ExchangeRateSource,
  ExchangeRateSyncDto,
} from '@eam-js/finances/api';
import {
  EXCHANGE_RATES_KEYS,
  ExchangeRatesApiService,
  INVESTMENTS_KEYS,
  REPORTS_KEYS,
} from '@eam-js/finances/data-access';
import { lastValueFrom } from 'rxjs';
import { apiErrorMessage, formatRateDate } from '../../exchange-rate-dialog';

const I18N = 'finances.sec-exchange-rates';

/** Interval to read the status of a running synchronization. */
export const SYNC_RUNNING_INTERVAL = 2_000;
/**
 * Interval to read the status while no synchronization is running, so that a
 * run started elsewhere, e.g. by the schedule, is noticed.
 */
export const SYNC_IDLE_INTERVAL = 30_000;

export interface ExchangeRateFilter {
  fromCurrency: string;
  toCurrency: string;
  startDate: Date | null;
  endDate: Date | null;
  source: ExchangeRateSource | null;
}

export const EMPTY_FILTER: ExchangeRateFilter = {
  fromCurrency: '',
  toCurrency: '',
  startDate: null,
  endDate: null,
  source: null,
};

const INITIAL_STATE: TableState = {
  pageIndex: 1,
  pageSize: 25,
  sort: { columnId: 'date', direction: 'desc' },
};

export function toQueryParams(
  filter: ExchangeRateFilter,
  state: TableState
): ExchangeRateQueryParams {
  const { pageIndex, pageSize, sort } = state;
  return {
    fromCurrency: filter.fromCurrency || undefined,
    toCurrency: filter.toCurrency || undefined,
    startDate: filter.startDate ? formatRateDate(filter.startDate) : undefined,
    endDate: filter.endDate ? formatRateDate(filter.endDate) : undefined,
    source: filter.source ?? undefined,
    $top: pageSize,
    $skip: (pageIndex - 1) * pageSize,
    $sort: sort
      ? [`${sort.columnId},${sort.direction}` as SortParameter]
      : undefined,
  };
}

/** Identifies a run; the backend keeps only the running or the last one. */
function runKey(run: ExchangeRateSyncDto | null | undefined) {
  return run ? `${run.trigger}|${Date.parse(run.startedAt)}` : null;
}

export class ExchangeRatesStore {
  private readonly toastService = inject(ToastService);
  private readonly transloco = inject(TranslocoService);
  private readonly queryClient = inject(QueryClient);
  private readonly service = inject(ExchangeRatesApiService);

  /** The filter as entered; applied while it is valid. */
  readonly filter = signal<ExchangeRateFilter>(EMPTY_FILTER);
  readonly filterForm = form(this.filter, schemaPath => {
    validate(schemaPath.endDate, ({ value, valueOf }) => {
      const startDate = valueOf(schemaPath.startDate);
      const endDate = value();
      return startDate && endDate && startDate > endDate
        ? {
            kind: 'range',
            message: this.transloco.translate(`${I18N}.filter-range`),
          }
        : undefined;
    });
  });

  readonly filtered = computed(
    () => JSON.stringify(this.filter()) !== JSON.stringify(EMPTY_FILTER)
  );

  private readonly appliedFilter = linkedSignal<
    { filter: ExchangeRateFilter; valid: boolean },
    ExchangeRateFilter
  >({
    source: () => ({
      filter: this.filter(),
      valid: this.filterForm().valid(),
    }),
    computation: ({ filter, valid }, previous) =>
      valid ? filter : (previous?.value ?? EMPTY_FILTER),
    equal: (a, b) => JSON.stringify(a) === JSON.stringify(b),
  });

  /** Paging and sort; a changed filter starts at the first page again. */
  readonly state = linkedSignal<ExchangeRateFilter, TableState>({
    source: this.appliedFilter,
    computation: (_, previous) =>
      previous ? { ...previous.value, pageIndex: 1 } : INITIAL_STATE,
  });

  private readonly params = computed(() =>
    toQueryParams(this.appliedFilter(), this.state())
  );

  readonly rates = injectQuery(() => {
    const params = this.params();
    return {
      queryKey: EXCHANGE_RATES_KEYS.criteria(params),
      queryFn: () => lastValueFrom(this.service.read(params)),
      placeholderData: keepPreviousData,
    };
  });

  readonly entities = computed(() => this.rates.data()?.data ?? []);
  readonly totalItems = computed(() => this.rates.data()?.meta.totalCount ?? 0);

  /** The running or last synchronization; `null` before the first one. */
  readonly sync = injectQuery(() => ({
    queryKey: EXCHANGE_RATES_KEYS.sync(),
    queryFn: () => lastValueFrom(this.service.readSync()),
    refetchInterval: (query: {
      state: { data?: ExchangeRateSyncDto | null };
    }) =>
      query.state.data?.status === 'RUNNING'
        ? SYNC_RUNNING_INTERVAL
        : SYNC_IDLE_INTERVAL,
  }));

  readonly syncRunning = computed(() => this.sync.data()?.status === 'RUNNING');

  readonly deleteMutation = injectMutation(() => ({
    mutationFn: (rate: ExchangeRateDto) =>
      lastValueFrom(this.service.delete(rate.id, createPayload<unknown>({}))),
    onSuccess: () => {
      this.toastService.success({ message: `${I18N}.deleted` });
      this.ratesChanged();
    },
    onError: (error: ApiError) =>
      this.toastService.error({
        title: `${I18N}.errors.delete`,
        message: this.errorMessage(error),
      }),
  }));

  constructor() {
    // reload the rates once a run finished, whether it was started here or
    // elsewhere; the first status read only tells what happened before
    let previous: ExchangeRateSyncDto | null | undefined;
    effect(() => {
      if (!this.sync.isSuccess()) {
        return;
      }
      const run = this.sync.data();
      untracked(() => {
        const finished =
          previous !== undefined &&
          run?.status !== 'RUNNING' &&
          (previous?.status === 'RUNNING' || runKey(previous) !== runKey(run));
        if (finished && run) {
          this.syncFinished(run);
        }
        previous = run;
      });
    });
  }

  resetFilter() {
    this.filter.set(EMPTY_FILTER);
  }

  setState(state: TableState) {
    this.state.set(state);
  }

  /** Shows a just started run until the status is read again. */
  syncStarted(run: ExchangeRateSyncDto) {
    this.queryClient.setQueryData(EXCHANGE_RATES_KEYS.sync(), run);
  }

  reloadSync() {
    this.queryClient.invalidateQueries({
      queryKey: EXCHANGE_RATES_KEYS.sync(),
    });
  }

  reload() {
    this.queryClient.invalidateQueries({
      queryKey: EXCHANGE_RATES_KEYS.all(),
    });
    this.reloadSync();
  }

  /** Rates were set, deleted or synchronized. */
  ratesChanged() {
    this.queryClient.invalidateQueries({
      queryKey: EXCHANGE_RATES_KEYS.all(),
    });
    // positions and reports are converted with the rates
    this.queryClient.invalidateQueries({ queryKey: INVESTMENTS_KEYS.all() });
    this.queryClient.invalidateQueries({ queryKey: REPORTS_KEYS.all() });
  }

  /** Message of a failed request, for the user. */
  errorMessage(error: ApiError): string {
    return apiErrorMessage(
      error,
      this.transloco.translate(`${I18N}.errors.unreachable`)
    );
  }

  private syncFinished(run: ExchangeRateSyncDto) {
    // even a failed run may have saved the rates before its failure
    this.ratesChanged();
    const toast = {
      title: `${I18N}.sync-statuses.${run.status}`,
      message: `${I18N}.sync-result`,
      params: {
        created: run.created,
        updated: run.updated,
        skipped: run.skipped,
        failed: run.failed,
      },
    };
    if (run.status === 'SUCCEEDED') {
      this.toastService.success(toast);
    } else {
      this.toastService.error({
        ...toast,
        message: run.errors[0] ?? toast.message,
      });
    }
  }
}
