import { inject, Service } from '@angular/core';
import { ProcessRequestDto } from '@eam-js/backend/api';
import { RequestBuilder } from '@eam-js/core/http';
import {
  AddWatchlistEntryDto,
  WatchlistApi,
  WatchlistDto,
} from '@eam-js/finances/api';
import { Observable } from 'rxjs';

export const WATCHLIST_KEYS = {
  all: () => ['watchlist'] as const,
};

@Service()
export class WatchlistApiService {
  private readonly rb = inject(RequestBuilder);

  read(): Observable<WatchlistDto> {
    return this.rb.get<WatchlistDto>(WatchlistApi.QUERY_WATCHLIST);
  }

  add(payload: ProcessRequestDto<AddWatchlistEntryDto>): Observable<void> {
    return this.rb.post<void, ProcessRequestDto<AddWatchlistEntryDto>>(
      WatchlistApi.COMMAND_WATCHLIST,
      { value: payload }
    );
  }

  remove(securityId: string): Observable<void> {
    return this.rb.delete<void>(WatchlistApi.COMMAND_WATCHLIST_ENTRY, {
      path: { securityId },
    });
  }
}
