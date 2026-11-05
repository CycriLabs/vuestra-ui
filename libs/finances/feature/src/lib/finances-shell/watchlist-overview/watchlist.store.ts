import { computed, effect, inject, untracked } from '@angular/core';
import { createPayload } from '@vuestra/backend/api';
import { ToastService } from '@vuestra/components/toast';
import {
  ApiError,
  injectMutation,
  injectQuery,
  QueryClient,
} from '@vuestra/core/http';
import {
  AddWatchlistEntryDto,
  SecurityPriceSyncDto,
  WatchlistEntryDto,
} from '@vuestra/finances/api';
import {
  INVESTMENTS_KEYS,
  SECURITIES_KEYS,
  SecuritiesApiService,
  WATCHLIST_KEYS,
  WatchlistApiService,
} from '@vuestra/finances/data-access';
import { lastValueFrom } from 'rxjs';

const I18N = 'finances.sec-watchlist';

/** Interval to read the status of a running price synchronization. */
export const PRICE_SYNC_RUNNING_INTERVAL = 2_000;

export class WatchlistStore {
  private readonly toastService = inject(ToastService);
  private readonly queryClient = inject(QueryClient);
  private readonly service = inject(WatchlistApiService);
  private readonly securitiesService = inject(SecuritiesApiService);

  readonly watchlist = injectQuery(() => ({
    queryKey: WATCHLIST_KEYS.all(),
    queryFn: () => lastValueFrom(this.service.read()),
  }));

  readonly entries = computed(() => this.watchlist.data()?.data ?? []);
  readonly lastSuccessfulSyncAt = computed(
    () => this.watchlist.data()?.lastSuccessfulSyncAt ?? null
  );

  /**
   * The running or last price synchronization; `null` before the first one.
   * Read once and read again only while a run is running and its status
   * could be read.
   */
  readonly sync = injectQuery(() => ({
    queryKey: SECURITIES_KEYS.priceSync(),
    queryFn: () => lastValueFrom(this.securitiesService.priceSyncStatus()),
    refetchInterval: (query: {
      state: { data?: SecurityPriceSyncDto | null; status: string };
    }) =>
      query.state.status !== 'error' && query.state.data?.status === 'RUNNING'
        ? PRICE_SYNC_RUNNING_INTERVAL
        : false,
  }));

  readonly syncRunning = computed(
    () => !this.sync.isError() && this.sync.data()?.status === 'RUNNING'
  );

  readonly addMutation = injectMutation(() => ({
    mutationFn: (securityId: string) =>
      lastValueFrom(
        this.service.add(createPayload<AddWatchlistEntryDto>({ securityId })),
        { defaultValue: undefined }
      ),
    onSuccess: () => {
      this.toastService.success({ message: `${I18N}.added` });
      this.reload();
    },
    onError: (error: ApiError) =>
      this.toastService.error({
        title: `${I18N}.errors.add`,
        message: error.message,
      }),
  }));

  readonly removeMutation = injectMutation(() => ({
    mutationFn: (entry: WatchlistEntryDto) =>
      lastValueFrom(this.service.remove(entry.securityId), {
        defaultValue: undefined,
      }),
    onSuccess: () => {
      this.toastService.success({ message: `${I18N}.removed` });
      this.reload();
    },
    onError: (error: ApiError) =>
      this.toastService.error({
        title: `${I18N}.errors.remove`,
        message: error.message,
      }),
  }));

  /** Starts a price synchronization of the watchlist; the shown data is kept. */
  readonly syncMutation = injectMutation(() => ({
    mutationFn: () => lastValueFrom(this.securitiesService.syncPrices()),
    onSuccess: (run: SecurityPriceSyncDto) => this.syncStarted(run),
    onError: (error: ApiError) =>
      this.toastService.error({
        title: `${I18N}.errors.sync-start`,
        message: error.message,
      }),
  }));

  /** Start of the run that was started here or seen running. */
  private followed: number | null = null;

  constructor() {
    // reload the entries once the followed run finished
    effect(() => {
      const error = this.sync.error();
      if (error) {
        untracked(() =>
          this.toastService.error({
            title: `${I18N}.errors.sync-status`,
            message: error.message,
          })
        );
        return;
      }
      if (!this.sync.isSuccess()) {
        return;
      }
      const run = this.sync.data();
      untracked(() => {
        if (run?.status === 'RUNNING') {
          this.follow(run);
        } else if (run && Date.parse(run.startedAt) === this.followed) {
          this.followed = null;
          this.syncFinished(run);
        }
      });
    });
  }

  reload() {
    this.queryClient.invalidateQueries({ queryKey: WATCHLIST_KEYS.all() });
  }

  /** Shows a just started run and reads its status again. */
  private syncStarted(run: SecurityPriceSyncDto) {
    this.follow(run);
    this.queryClient.setQueryData(SECURITIES_KEYS.priceSync(), run);
    // the run may be over already
    this.queryClient.invalidateQueries({
      queryKey: SECURITIES_KEYS.priceSync(),
    });
  }

  private follow(run: SecurityPriceSyncDto) {
    this.followed = Date.parse(run.startedAt);
  }

  private syncFinished(run: SecurityPriceSyncDto) {
    // even a failed run may have saved prices before its failure
    this.reload();
    this.queryClient.invalidateQueries({ queryKey: SECURITIES_KEYS.all() });
    this.queryClient.invalidateQueries({ queryKey: INVESTMENTS_KEYS.all() });
    const toast = {
      title: `${I18N}.sync-statuses.${run.status}`,
      message: `${I18N}.sync-result`,
      params: { synchronized: run.succeeded, failed: run.failed },
    };
    if (run.status === 'SUCCEEDED') {
      this.toastService.success(toast);
    } else if (run.failures.length > 0) {
      this.toastService.error({
        ...toast,
        message: `${I18N}.sync-failures`,
        params: {
          ...toast.params,
          failures: run.failures
            .map(failure => `${failure.ticker}: ${failure.message}`)
            .join('; '),
        },
      });
    } else {
      this.toastService.error(toast);
    }
  }
}
