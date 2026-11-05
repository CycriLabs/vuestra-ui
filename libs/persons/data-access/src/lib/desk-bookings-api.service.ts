import { inject, Service } from '@angular/core';
import {
  CollectionDto,
  ProcessRequestDto,
  ProcessResponseDto,
} from '@vuestra/backend/api';
import { RequestBuilder } from '@vuestra/core/http';
import {
  CreateDeskBookingDto,
  DeskBookingDto,
  FloorPlanAvailabilityDto,
  FloorPlansApi,
  MyDeskBookingsRequestParamDto,
} from '@vuestra/persons/api';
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
  mine: (filter?: MyDeskBookingsRequestParamDto) =>
    [...DESK_BOOKINGS_KEYS.all(), 'mine', filter] as const,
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

  /**
   * Own bookings across organizations, one page of the filter; without filter, the bookings of
   * today and later.
   */
  mine(
    filter?: MyDeskBookingsRequestParamDto
  ): Observable<CollectionDto<DeskBookingDto>> {
    return this.rb.get<CollectionDto<DeskBookingDto>>(
      FloorPlansApi.QUERY_MY_DESK_BOOKINGS,
      { query: filter }
    );
  }

  /** Cancels an own booking that is not in the past. */
  cancel(bookingId: string): Observable<void> {
    return this.rb.delete<void>(FloorPlansApi.COMMAND_DESK_BOOKING, {
      path: { bookingId },
    });
  }
}
