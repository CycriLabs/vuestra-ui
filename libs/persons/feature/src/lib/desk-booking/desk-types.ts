import { DeskType, FloorPlanDto } from '@vuestra/persons/api';

/** The desk types booked for a slot; meeting rooms are booked for a time range. */
export const SLOT_BOOKING_TYPES: readonly DeskType[] = [
  'DESK',
  'PARKING_SPACE',
];

/** How many desks of the type the floor plan has. */
export function countOf(floorPlan: FloorPlanDto, type: DeskType): number {
  switch (type) {
    case 'PARKING_SPACE':
      return floorPlan.parkingSpaceCount ?? 0;
    case 'MEETING_ROOM':
      return floorPlan.meetingRoomCount ?? 0;
    default:
      return floorPlan.deskCount ?? 0;
  }
}

/** The types the floor plans have desks of, desks without any. */
export function typesOf(
  floorPlans: readonly FloorPlanDto[],
  candidates: readonly DeskType[] = SLOT_BOOKING_TYPES
): DeskType[] {
  const types = candidates.filter(type =>
    floorPlans.some(plan => countOf(plan, type) > 0)
  );
  return types.length ? types : ['DESK'];
}

/** The type of the query parameter if it is one of the types, else the first. */
export function typeOf(param: string | null | undefined, types: DeskType[]) {
  return types.includes(param as DeskType) ? (param as DeskType) : types[0];
}
