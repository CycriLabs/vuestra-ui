import { inject, Service } from '@angular/core';
import { ProcessResponseDto } from '@vuestra/backend/api';
import { HttpConfiguration, RequestBuilder } from '@vuestra/core/http';
import { CalendarFeedDto, FloorPlansApi } from '@vuestra/persons/api';
import { map, Observable } from 'rxjs';

export const CALENDAR_FEED_KEYS = {
  all: () => ['calendar-feed'] as const,
  mine: () => [...CALENDAR_FEED_KEYS.all(), 'mine'] as const,
};

/**
 * The personal calendar feed of the current person: calendar apps subscribe to its URL without
 * signing in, the token in the URL is the secret.
 */
@Service()
export class CalendarFeedApiService {
  private readonly rb = inject(RequestBuilder);
  private readonly httpConfiguration = inject(HttpConfiguration);

  /** Whether the person has a feed and since when; never with token. */
  read(): Observable<CalendarFeedDto> {
    return this.rb.get<CalendarFeedDto>(FloorPlansApi.QUERY_CALENDAR_FEED);
  }

  /**
   * Creates the feed, or replaces its token so the previous URL stops working. The token is
   * only returned here.
   */
  regenerate(): Observable<CalendarFeedDto> {
    return this.rb
      .post<
        ProcessResponseDto<CalendarFeedDto>,
        Record<string, never>
      >(FloorPlansApi.COMMAND_CALENDAR_FEED, { value: {} })
      .pipe(map(response => response.data));
  }

  /** Deletes the feed; its URL stops working. */
  revoke(): Observable<void> {
    return this.rb.delete<void>(FloorPlansApi.COMMAND_CALENDAR_FEED);
  }

  /** The absolute subscription URL of the feed with the token. */
  feedUrl(token: string): string {
    return FloorPlansApi.PUBLIC_CALENDAR_FEED.replace(
      '{api}',
      this.httpConfiguration.getUrl('api')
    ).replace('{token}', encodeURIComponent(token));
  }
}
