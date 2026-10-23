import { inject, Service } from '@angular/core';
import {
  CollectionDto,
  ProcessRequestDto,
  ProcessResponseDto,
} from '@eam-js/backend/api';
import { RequestBuilder } from '@eam-js/core/http';
import {
  CreateDeskBookingDto,
  DeskBookingDto,
  FloorPlanAvailabilityDto,
  FloorPlansApi,
} from '@eam-js/persons/api';
import { map, Observable } from 'rxjs';

export const DESK_BOOKINGS_KEYS = {
  all: () => ['desk-bookings'] as const,
  availability: (organizationId: string, floorPlanId: string, date: string) =>
    [
      ...DESK_BOOKINGS_KEYS.all(),
      'availability',
      organizationId,
      floorPlanId,
      date,
    ] as const,
  mine: (from?: string) =>
    [...DESK_BOOKINGS_KEYS.all(), 'mine', from ?? 'today'] as const,
};

/**
 * Desk bookings of the current person. Violated booking rules answer 400 `VALIDATION_ERROR` with
 * one detail per rule (`DeskBookingErrorCode`); bookings of others and desks of other
 * organizations are not found.
 */
@Service()
export class DeskBookingsApiService {
  private readonly rb = inject(RequestBuilder);

  /** The desks of the floor plan with their bookings on the date (`yyyy-MM-dd`). */
  availability(
    organizationId: string,
    floorPlanId: string,
    date: string
  ): Observable<FloorPlanAvailabilityDto> {
    return this.rb.get<FloorPlanAvailabilityDto>(
      FloorPlansApi.QUERY_AVAILABILITY,
      { path: { id: organizationId, floorPlanId }, query: { date } }
    );
  }

  book(
    organizationId: string,
    payload: ProcessRequestDto<CreateDeskBookingDto>
  ): Observable<DeskBookingDto> {
    return this.rb
      .post<
        ProcessResponseDto<DeskBookingDto>,
        ProcessRequestDto<CreateDeskBookingDto>
      >(FloorPlansApi.COMMAND_DESK_BOOKINGS, { value: payload }, { path: { id: organizationId } })
      .pipe(map(response => response.data));
  }

  /** Own bookings from the date on (today if not given), across organizations. */
  mine(from?: string): Observable<CollectionDto<DeskBookingDto>> {
    return this.rb.get<CollectionDto<DeskBookingDto>>(
      FloorPlansApi.QUERY_MY_DESK_BOOKINGS,
      { query: from ? { from } : undefined }
    );
  }

  /** Cancels an own booking that is not in the past. */
  cancel(bookingId: string): Observable<void> {
    return this.rb.delete<void>(FloorPlansApi.COMMAND_DESK_BOOKING, {
      path: { bookingId },
    });
  }
}
