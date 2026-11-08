import { DeskBookingSlot, FreeDeskDto } from '@vuestra/persons/api';
import { DESK_BOOKING_PARAMS } from '../desk-booking/desk-booking-store';

/** The free desks of a floor of a floor plan. */
export interface FreeDeskFloor {
  id: string;
  name: string | null;
  desks: FreeDeskDto[];
}

/** The free desks of a floor plan, per floor. */
export interface FreeDeskPlan {
  id: string;
  name: string;
  building: string;
  floors: FreeDeskFloor[];
}

/**
 * The free desks grouped by floor plan and floor, in the order of the
 * backend: by plan name, floor order and desk number.
 */
export function groupFreeDesks(desks: readonly FreeDeskDto[]): FreeDeskPlan[] {
  const plans: FreeDeskPlan[] = [];
  for (const desk of desks) {
    let plan = plans.find(candidate => candidate.id === desk.floorPlanId);
    if (!plan) {
      plan = {
        id: desk.floorPlanId,
        name: desk.floorPlanName,
        building: desk.building,
        floors: [],
      };
      plans.push(plan);
    }
    let floor = plan.floors.find(candidate => candidate.id === desk.floorId);
    if (!floor) {
      floor = { id: desk.floorId, name: desk.floorName ?? null, desks: [] };
      plan.floors.push(floor);
    }
    floor.desks.push(desk);
  }
  return plans;
}

/**
 * The query parameters of the booking page showing the desk on the date and
 * slot, booked for the person if given.
 */
export function bookingParams(
  organizationId: string,
  desk: FreeDeskDto,
  date: string,
  slot: DeskBookingSlot,
  personId: string | null
): Record<string, string> {
  return {
    [DESK_BOOKING_PARAMS.organization]: organizationId,
    [DESK_BOOKING_PARAMS.floorPlan]: desk.floorPlanId,
    [DESK_BOOKING_PARAMS.date]: date,
    [DESK_BOOKING_PARAMS.slot]: slot,
    [DESK_BOOKING_PARAMS.desk]: desk.markerId,
    ...(desk.type && desk.type !== 'DESK'
      ? { [DESK_BOOKING_PARAMS.type]: desk.type }
      : {}),
    ...(personId ? { [DESK_BOOKING_PARAMS.person]: personId } : {}),
  };
}
