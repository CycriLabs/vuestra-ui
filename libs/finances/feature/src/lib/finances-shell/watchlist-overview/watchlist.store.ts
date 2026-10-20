import { computed, inject } from '@angular/core';
import { ToastService } from '@eam-js/components/toast';
import {
  ApiError,
  injectMutation,
  injectQuery,
  QueryClient,
} from '@eam-js/core/http';
import { lastValueFrom } from 'rxjs';
import { WatchlistMockService } from './watchlist-mock';
import { WatchlistEntry } from './watchlist-model';

const I18N = 'finances.sec-watchlist';

export const WATCHLIST_KEYS = {
  all: () => ['watchlist'] as const,
};

export class WatchlistStore {
  private readonly toastService = inject(ToastService);
  private readonly queryClient = inject(QueryClient);
  private readonly service = inject(WatchlistMockService);

  readonly watchlist = injectQuery(() => ({
    queryKey: WATCHLIST_KEYS.all(),
    queryFn: () => lastValueFrom(this.service.read()),
  }));

  readonly entries = computed(() => this.watchlist.data()?.data ?? []);
  readonly lastSuccessfulSyncAt = computed(
    () => this.watchlist.data()?.lastSuccessfulSyncAt ?? null
  );

  readonly removeMutation = injectMutation(() => ({
    mutationFn: (entry: WatchlistEntry) =>
      lastValueFrom(this.service.remove(entry.securityId)),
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

  readonly syncMutation = injectMutation(() => ({
    mutationFn: () => lastValueFrom(this.service.synchronize()),
    // the prices and the time of the last synchronization changed
    onSettled: () => this.reload(),
  }));

  reload() {
    this.queryClient.invalidateQueries({ queryKey: WATCHLIST_KEYS.all() });
  }
}
