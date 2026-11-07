/**
 * The personal calendar feed of the current person: a subscription URL with their desk bookings
 * across organizations, secured by a token.
 */
export interface CalendarFeedDto {
  active: boolean;
  /** When the current token was created (local date-time), if the person has a feed. */
  created?: string | null;
  /** Only returned right after creating or regenerating the feed. */
  token?: string | null;
}
