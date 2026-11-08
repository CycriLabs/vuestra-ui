import { DeskType } from './floor-plan';
import {
  BookingPersonDto,
  DeskBookingDto,
  DeskBookingSlot,
  FreeDeskDto,
} from './desk-booking';

/** An organization that the current person and a colleague both belong to. */
export interface ColleagueOrganizationDto {
  id: string;
  name: string;
}

/** A favourite colleague of the current person. */
export interface FavouriteColleagueDto {
  personId: string;
  firstName: string;
  lastName?: string | null;
  organizations: ColleagueOrganizationDto[];
  /**
   * The next booking from today on in the shared organizations; organizations that hide booker
   * names are left out.
   */
  nextBooking?: DeskBookingDto | null;
}

/** A booking within the office presence of a day. */
export interface OfficePresenceBookingDto {
  bookingId: string;
  deskId: string;
  deskNumber: string;
  deskType: DeskType;
  floorId: string;
  floorName?: string | null;
  slot: DeskBookingSlot;
  person: BookingPersonDto;
  /** Whether the person is a favourite colleague of the current person. */
  favourite: boolean;
  mine: boolean;
}

/** How busy a floor plan is on a day, and who is there. */
export interface OfficePresenceFloorPlanDto {
  floorPlanId: string;
  name: string;
  building?: string | null;
  activeDesks: number;
  /** Closed, or not bookable on the weekday. */
  closed: boolean;
  /** Desks booked in the morning, full days included. */
  bookedMorning: number;
  /** Desks booked in the afternoon, full days included. */
  bookedAfternoon: number;
  /** Only the own bookings when booker names are hidden from the current person. */
  bookings: OfficePresenceBookingDto[];
}

/** Who is in the office of an organization on a day, per floor plan. */
export interface OfficePresenceDto {
  date: string;
  /** Whether the current person sees who booked a desk. */
  namesVisible: boolean;
  floorPlans: OfficePresenceFloorPlanDto[];
}

/** A free desk close to a favourite colleague who is in the office. */
export interface DeskSuggestionDto {
  desk: FreeDeskDto;
  colleague: BookingPersonDto;
  colleagueDeskNumber: string;
  /** Distance between both desks in layout units. */
  distance: number;
}
