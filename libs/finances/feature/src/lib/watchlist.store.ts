import { computed, inject, signal } from '@angular/core';
import { createPayload } from '@vuestra/backend/api';
import { ToastService } from '@vuestra/components/toast';
import { ApiError, injectQuery, QueryClient } from '@vuestra/core/http';
import { TranslocoService } from '@vuestra/core/i18n';
import { AddWatchlistEntryDto } from '@vuestra/finances/api';
import {
  WATCHLIST_KEYS,
  WatchlistApiService,
} from '@vuestra/finances/data-access';
import { lastValueFrom } from 'rxjs';

/**
 * Which securities are on the watchlist, for lists that show a watch toggle.
 * Toggling shows the new state right away and reverts it with an error toast
 * if the watchlist could not be updated. Toggles are ignored until the
 * watchlist is loaded and while a toggle of the same security is in flight.
 */
export class WatchlistStore {
  private readonly queryClient = inject(QueryClient);
  private readonly toastService = inject(ToastService);
  private readonly transloco = inject(TranslocoService);
  private readonly service = inject(WatchlistApiService);

  readonly query = injectQuery(() => ({
    queryKey: WATCHLIST_KEYS.all(),
    queryFn: () => lastValueFrom(this.service.read()),
  }));

  /** Toggles not yet reflected by the query, by security id. */
  private readonly pending = signal<ReadonlyMap<string, boolean>>(new Map());

  readonly watchedIds = computed<ReadonlySet<string>>(() => {
    const ids = new Set(
      this.query.data()?.data.map(entry => entry.securityId) ?? []
    );
    for (const [securityId, watched] of this.pending()) {
      if (watched) {
        ids.add(securityId);
      } else {
        ids.delete(securityId);
      }
    }
    return ids;
  });

  async toggle(securityId: string) {
    if (!this.query.isSuccess() || this.pending().has(securityId)) {
      return;
    }
    const watch = !this.watchedIds().has(securityId);
    this.setPending(securityId, watch);
    try {
      await lastValueFrom(
        watch
          ? this.service.add(
              createPayload<AddWatchlistEntryDto>({ securityId })
            )
          : this.service.remove(securityId),
        { defaultValue: undefined }
      );
      await this.queryClient.invalidateQueries({
        queryKey: WATCHLIST_KEYS.all(),
      });
    } catch (error) {
      this.toastService.error({
        title: this.transloco.translate('finances.errors.update-watchlist'),
        message: (error as ApiError).message,
      });
    } finally {
      this.setPending(securityId, null);
    }
  }

  private setPending(securityId: string, watched: boolean | null) {
    this.pending.update(pending => {
      const next = new Map(pending);
      if (watched === null) {
        next.delete(securityId);
      } else {
        next.set(securityId, watched);
      }
      return next;
    });
  }
}
