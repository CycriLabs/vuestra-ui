import { inject, Service } from '@angular/core';
import {
  CollectionDto,
  ProcessRequestDto,
  ProcessResponseDto,
} from '@vuestra/backend/api';
import { RequestBuilder } from '@vuestra/core/http';
import {
  CreateDeskBookingDto,
  CreateDeskBookingSeriesDto,
  DeskBookingChangeDto,
  DeskBookingDto,
  DeskBookingOccurrenceDto,
  DeskBookingRecurrenceDto,
  DeskBookingSeriesDto,
  FloorPlanAvailabilityDto,
  FloorPlansApi,
  FreeDeskDto,
  DeskType,
  FreeDesksRequestDto,
  MyDeskBookingsRequestParamDto,
  OrganizationDeskBookingsRequestParamDto,
  UpdateDeskBookingDto,
} from '@vuestra/persons/api';
import { toPropertyFilterParams } from '@vuestra/properties/api';
import { map, Observable } from 'rxjs';

export const DESK_BOOKINGS_KEYS = {
  all: () => ['desk-bookings'] as const,
  availability: (
    organizationId: string,
    floorPlanId: string,
    date: string,
    personId?: string | null,
    type: DeskType = 'DESK'
  ) =>
    [
      ...DESK_BOOKINGS_KEYS.all(),
      'availability',
      organizationId,
      floorPlanId,
      date,
      type,
      ...(personId ? [personId] : []),
    ] as const,
  freeDesks: (organizationId: string, request: FreeDesksRequestDto) =>
    [
      ...DESK_BOOKINGS_KEYS.all(),
      'free-desks',
      organizationId,
      request,
    ] as const,
  series: (seriesId: string) =>
    [...DESK_BOOKINGS_KEYS.all(), 'series', seriesId] as const,
  seriesPreview: (
    organizationId: string,
    recurrence: DeskBookingRecurrenceDto
  ) =>
    [
      ...DESK_BOOKINGS_KEYS.all(),
      'series-preview',
      organizationId,
      recurrence,
    ] as const,
  mine: (filter?: MyDeskBookingsRequestParamDto) =>
    [...DESK_BOOKINGS_KEYS.all(), 'mine', filter] as const,
  organization: (
    organizationId: string,
    filter?: OrganizationDeskBookingsRequestParamDto
  ) =>
    [
      ...DESK_BOOKINGS_KEYS.all(),
      'organization',
      organizationId,
      filter,
    ] as const,
};

/**
 * Desk bookings of the current person, and for admins and owners all bookings of their
 * organization. Violated booking rules answer 400 `VALIDATION_ERROR` with one detail per rule
 * (`DeskBookingErrorCode`); bookings of others and desks of other organizations are not found,
 * the organization's bookings answer 403 to employees.
 */
@Service()
export class DeskBookingsApiService {
  private readonly rb = inject(RequestBuilder);

  /**
   * The desks of a type of the floor plan with their bookings on the date
   * (`yyyy-MM-dd`). With `personId` (admins and owners), restrictions are
   * evaluated for that employee instead of the current person.
   */
  availability(
    organizationId: string,
    floorPlanId: string,
    date: string,
    personId?: string | null,
    type: DeskType = 'DESK'
  ): Observable<FloorPlanAvailabilityDto> {
    return this.rb.get<FloorPlanAvailabilityDto>(
      FloorPlansApi.QUERY_AVAILABILITY,
      {
        path: { id: organizationId, floorPlanId },
        query: {
          date,
          ...(personId ? { personId } : {}),
          ...(type !== 'DESK' ? { type } : {}),
        },
      }
    );
  }

  /**
   * Free desks across the floor plans of the organization on a date and slot,
   * by floor plan, floor and desk number.
   */
  freeDesks(
    organizationId: string,
    request: FreeDesksRequestDto
  ): Observable<FreeDeskDto[]> {
    const { filters, ...params } = request;
    return this.rb.get<FreeDeskDto[]>(FloorPlansApi.QUERY_FREE_DESKS, {
      path: { id: organizationId },
      query: {
        ...Object.fromEntries(
          Object.entries(params).filter(
            ([, value]) => value !== undefined && value !== null && value !== ''
          )
        ),
        ...toPropertyFilterParams(filters),
      },
    });
  }

  /** Books a desk for the current person, or for admins and owners for `data.personId`. */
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

  /**
   * Bookings of the organization, one page of the filter; for admins and owners. Without
   * `status`, `from` and `to`, the bookings of today and later.
   */
  organizationBookings(
    organizationId: string,
    filter?: OrganizationDeskBookingsRequestParamDto
  ): Observable<CollectionDto<DeskBookingDto>> {
    return this.rb.get<CollectionDto<DeskBookingDto>>(
      FloorPlansApi.QUERY_ORGANIZATION_DESK_BOOKINGS,
      { path: { id: organizationId }, query: filter }
    );
  }

  /**
   * All bookings of the organization matching the filter as CSV (UTF-8 with byte order mark);
   * paging is ignored. For admins and owners.
   */
  export(
    organizationId: string,
    filter?: OrganizationDeskBookingsRequestParamDto
  ): Observable<Blob> {
    const query = { ...filter };
    delete query.$top;
    delete query.$skip;
    return this.rb.get<Blob>(
      FloorPlansApi.QUERY_ORGANIZATION_DESK_BOOKINGS_EXPORT,
      { path: { id: organizationId }, query, responseType: 'blob' }
    );
  }

  /**
   * Cancels a booking that is not in the past: an own one before the organization's cutoff, or
   * as admin or owner any booking of the organization.
   */
  cancel(bookingId: string): Observable<void> {
    return this.rb.delete<void>(FloorPlansApi.COMMAND_DESK_BOOKING, {
      path: { bookingId },
    });
  }

  /**
   * Moves a booking to another desk, date or slot, checked with the booking rules like a new
   * booking; an occurrence leaves its series. Own bookings until the cancellation cutoff, as
   * admin or owner every upcoming booking of the organization.
   */
  update(
    bookingId: string,
    payload: ProcessRequestDto<UpdateDeskBookingDto>
  ): Observable<DeskBookingChangeDto> {
    return this.rb
      .put<
        ProcessResponseDto<DeskBookingChangeDto>,
        ProcessRequestDto<UpdateDeskBookingDto>
      >(FloorPlansApi.COMMAND_DESK_BOOKING, { value: payload }, { path: { bookingId } })
      .pipe(map(response => response.data));
  }

  /** Every date of the series with the booking rules it violates, without booking anything. */
  previewSeries(
    organizationId: string,
    recurrence: DeskBookingRecurrenceDto
  ): Observable<DeskBookingOccurrenceDto[]> {
    return this.rb.get<DeskBookingOccurrenceDto[]>(
      FloorPlansApi.QUERY_DESK_BOOKING_SERIES_PREVIEW,
      { path: { id: organizationId }, query: recurrence }
    );
  }

  /**
   * Books the valid occurrences of the series; the result lists the skipped dates. Rejected
   * with `SERIES_HAS_NO_VALID_OCCURRENCE` if no date can be booked.
   */
  createSeries(
    organizationId: string,
    payload: ProcessRequestDto<CreateDeskBookingSeriesDto>
  ): Observable<DeskBookingSeriesDto> {
    return this.rb
      .post<
        ProcessResponseDto<DeskBookingSeriesDto>,
        ProcessRequestDto<CreateDeskBookingSeriesDto>
      >(FloorPlansApi.COMMAND_DESK_BOOKING_SERIES_CREATE, { value: payload }, { path: { id: organizationId } })
      .pipe(map(response => response.data));
  }

  /** The series with its upcoming occurrences. */
  readSeries(seriesId: string): Observable<DeskBookingSeriesDto> {
    return this.rb.get<DeskBookingSeriesDto>(
      FloorPlansApi.QUERY_DESK_BOOKING_SERIES,
      { path: { seriesId } }
    );
  }

  /**
   * Cancels the upcoming occurrences of the series that can still be cancelled: own ones until
   * the cutoff, all of them for admins and owners.
   */
  cancelSeries(seriesId: string): Observable<void> {
    return this.rb.delete<void>(FloorPlansApi.COMMAND_DESK_BOOKING_SERIES, {
      path: { seriesId },
    });
  }

  /** The booking as iCalendar file. */
  bookingCalendar(bookingId: string): Observable<Blob> {
    return this.rb.get<Blob>(FloorPlansApi.QUERY_DESK_BOOKING_CALENDAR, {
      path: { bookingId },
      responseType: 'blob',
      accept: 'text/calendar',
    });
  }

  /** The series as one recurring iCalendar event. */
  seriesCalendar(seriesId: string): Observable<Blob> {
    return this.rb.get<Blob>(FloorPlansApi.QUERY_DESK_BOOKING_SERIES_CALENDAR, {
      path: { seriesId },
      responseType: 'blob',
      accept: 'text/calendar',
    });
  }
}
