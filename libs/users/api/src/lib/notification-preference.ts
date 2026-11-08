/** Event a notification informs about. */
export type NotificationType =
  | 'DESK_BOOKING_CREATED'
  | 'DESK_BOOKING_CANCELLED'
  | 'DESK_BOOKING_CREATED_BY_OTHER'
  | 'DESK_BOOKING_CANCELLED_BY_OTHER'
  | 'DESK_BOOKING_REMOVED_WITH_FLOOR_PLAN'
  | 'DESK_BOOKING_CHANGED'
  | 'DESK_BOOKING_CHANGED_BY_OTHER'
  | 'DESK_BOOKING_SERIES_CREATED'
  | 'DESK_BOOKING_SERIES_CREATED_BY_OTHER'
  | 'DESK_BOOKING_SERIES_CANCELLED'
  | 'DESK_BOOKING_SERIES_CANCELLED_BY_OTHER'
  | 'DESK_BOOKING_REMINDER'
  | 'ROOM_BOOKING_INVITATION'
  | 'ROOM_BOOKING_INVITATION_CHANGED'
  | 'ROOM_BOOKING_INVITATION_CANCELLED';

/** Translation keys of the notification types, relative to `settings.secNotifications.types`. */
export const NotificationTypeMapping: Record<NotificationType, string> = {
  ['DESK_BOOKING_CREATED']: 'deskBookingCreated',
  ['DESK_BOOKING_CANCELLED']: 'deskBookingCancelled',
  ['DESK_BOOKING_CREATED_BY_OTHER']: 'deskBookingCreatedByOther',
  ['DESK_BOOKING_CANCELLED_BY_OTHER']: 'deskBookingCancelledByOther',
  ['DESK_BOOKING_REMOVED_WITH_FLOOR_PLAN']: 'deskBookingRemovedWithFloorPlan',
  ['DESK_BOOKING_CHANGED']: 'deskBookingChanged',
  ['DESK_BOOKING_CHANGED_BY_OTHER']: 'deskBookingChangedByOther',
  ['DESK_BOOKING_SERIES_CREATED']: 'deskBookingSeriesCreated',
  ['DESK_BOOKING_SERIES_CREATED_BY_OTHER']: 'deskBookingSeriesCreatedByOther',
  ['DESK_BOOKING_SERIES_CANCELLED']: 'deskBookingSeriesCancelled',
  ['DESK_BOOKING_SERIES_CANCELLED_BY_OTHER']:
    'deskBookingSeriesCancelledByOther',
  ['DESK_BOOKING_REMINDER']: 'deskBookingReminder',
  ['ROOM_BOOKING_INVITATION']: 'roomBookingInvitation',
  ['ROOM_BOOKING_INVITATION_CHANGED']: 'roomBookingInvitationChanged',
  ['ROOM_BOOKING_INVITATION_CANCELLED']: 'roomBookingInvitationCancelled',
};

/** Translation keys of the known channels, relative to `settings.secNotifications.channels`. */
export const NotificationChannelMapping: Record<string, string> = {
  email: 'email',
};

/** Whether the current person receives notifications of a type through a channel. */
export interface NotificationPreferenceDto {
  type: NotificationType;
  /** Id of the channel, e.g. `email`. */
  channel: string;
  enabled: boolean;
}

/** Preferences to change; preferences that are not listed stay as they are. */
export interface UpdateNotificationPreferencesDto {
  preferences: NotificationPreferenceDto[];
}
