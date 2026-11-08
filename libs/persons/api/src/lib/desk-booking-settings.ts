/** Desk booking policies of an organization; defaults apply until an admin changes them. */
export interface DeskBookingSettingsDto {
  organizationId: string;
  /** How many days ahead of today desks can be booked. */
  windowDays: number;
  /** How many upcoming desk bookings a person may have; 0 is unlimited. */
  maxUpcomingBookings: number;
  /** How many upcoming parking space bookings a person may have; 0 is unlimited. */
  maxUpcomingParkingBookings: number;
  /** The longest meeting room booking in minutes, 15 to 1440. */
  roomMaxDurationMinutes: number;
  /** Days before the booking date until which a booking can be cancelled; 0 is off. */
  cancellationCutoffDays: number;
  /** Whether desks can be booked as recurring series. */
  recurringBookingsEnabled: boolean;
  /** How many days ahead of today a series may reach, 1 to 365. */
  seriesHorizonDays: number;
  /** Whether employees see who booked a desk; admins and owners always do. */
  bookerNamesVisible: boolean;
  /** Whether admins and owners can open the presence report. */
  presenceReportEnabled: boolean;
}

/** Settings that keep their stored value when left out of an update. */
type OptionalSettings =
  | 'maxUpcomingParkingBookings'
  | 'roomMaxDurationMinutes'
  | 'recurringBookingsEnabled'
  | 'seriesHorizonDays'
  | 'bookerNamesVisible'
  | 'presenceReportEnabled';

/**
 * Day fields 0 to 365, the upcoming-booking limits 0 to 999. Without the parking, room,
 * recurring-booking and privacy fields, their stored values are kept.
 */
export type UpdateDeskBookingSettingsDto = Omit<
  DeskBookingSettingsDto,
  'organizationId' | OptionalSettings
> &
  Partial<Pick<DeskBookingSettingsDto, OptionalSettings>>;
