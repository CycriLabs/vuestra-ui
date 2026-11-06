/** Desk booking policies of an organization; defaults apply until an admin changes them. */
export interface DeskBookingSettingsDto {
  organizationId: string;
  /** How many days ahead of today desks can be booked. */
  windowDays: number;
  /** How many upcoming bookings a person may have; 0 is unlimited. */
  maxUpcomingBookings: number;
  /** Days before the booking date until which a booking can be cancelled; 0 is off. */
  cancellationCutoffDays: number;
}

/** Day fields 0 to 365, the upcoming-booking limit 0 to 999. */
export type UpdateDeskBookingSettingsDto = Omit<
  DeskBookingSettingsDto,
  'organizationId'
>;
