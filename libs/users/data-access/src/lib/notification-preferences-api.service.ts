import { inject, Service } from '@angular/core';
import {
  CollectionDto,
  createPayload,
  ProcessRequestDto,
  ProcessResponseDto,
} from '@vuestra/backend/api';
import { RequestBuilder } from '@vuestra/core/http';
import {
  NotificationPreferenceDto,
  UpdateNotificationPreferencesDto,
  UsersApi,
} from '@vuestra/users/api';
import { map, Observable } from 'rxjs';

export const NOTIFICATION_PREFERENCES_KEYS = {
  all: () => ['notification-preferences'] as const,
  mine: () => [...NOTIFICATION_PREFERENCES_KEYS.all(), 'mine'] as const,
};

/**
 * Notification preferences of the current person: which notification types
 * they receive through which channel.
 */
@Service()
export class NotificationPreferencesApiService {
  private readonly rb = inject(RequestBuilder);

  /**
   * One preference per notification type and available channel, enabled
   * unless the person opted out, ordered by type and channel.
   */
  mine(): Observable<NotificationPreferenceDto[]> {
    return this.rb
      .get<
        CollectionDto<NotificationPreferenceDto>
      >(UsersApi.QUERY_NOTIFICATION_PREFERENCES)
      .pipe(map(response => response.data));
  }

  /**
   * Updates the given preferences; preferences that are not listed stay as
   * they are. An unavailable channel or a type and channel listed twice
   * answer 400 `VALIDATION_ERROR`.
   */
  updateMine(preferences: NotificationPreferenceDto[]): Observable<void> {
    return this.rb
      .put<
        ProcessResponseDto<void>,
        ProcessRequestDto<UpdateNotificationPreferencesDto>
      >(UsersApi.COMMAND_NOTIFICATION_PREFERENCES, {
        value: createPayload({ preferences }),
      })
      .pipe(map(() => undefined));
  }
}
