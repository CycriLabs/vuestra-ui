/** Desk booking policies of an organization; defaults apply until an admin changes them. */
export interface DeskBookingSettingsDto {
  organizationId: string;
  /** How many days ahead of today desks can be booked. */
  windowDays: number;
  /** How many upcoming bookings a person may have; 0 is unlimited. */
  maxUpcomingBookings: number;
  /** Days before the booking date until which a booking can be cancelled; 0 is off. */
  cancellationCutoffDays: number;
  /** Whether desks can be booked as recurring series. */
  recurringBookingsEnabled: boolean;
  /** How many days ahead of today a series may reach, 1 to 365. */
  seriesHorizonDays: number;
}

/**
 * Day fields 0 to 365, the upcoming-booking limit 0 to 999. Without the recurring-booking fields,
 * their stored values are kept.
 */
export type UpdateDeskBookingSettingsDto = Omit<
  DeskBookingSettingsDto,
  'organizationId' | 'recurringBookingsEnabled' | 'seriesHorizonDays'
> &
  Partial<
    Pick<
      DeskBookingSettingsDto,
      'recurringBookingsEnabled' | 'seriesHorizonDays'
    >
  >;
