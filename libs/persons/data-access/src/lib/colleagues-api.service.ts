import { inject, Service } from '@angular/core';
import { ProcessResponseDto } from '@vuestra/backend/api';
import { RequestBuilder } from '@vuestra/core/http';
import {
  DeskBookingSlot,
  DeskSuggestionDto,
  FavouriteColleagueDto,
  FloorPlansApi,
  OfficePresenceDto,
} from '@vuestra/persons/api';
import { map, Observable } from 'rxjs';

export const COLLEAGUES_KEYS = {
  all: () => ['colleagues'] as const,
  favourites: () => [...COLLEAGUES_KEYS.all(), 'favourites'] as const,
  officePresence: (organizationId: string, date: string) =>
    [
      ...COLLEAGUES_KEYS.all(),
      'office-presence',
      organizationId,
      date,
    ] as const,
  suggestions: (organizationId: string, date: string, slot: DeskBookingSlot) =>
    [
      ...COLLEAGUES_KEYS.all(),
      'suggestions',
      organizationId,
      date,
      slot,
    ] as const,
};

/**
 * Favourite colleagues of the current person, who is in the office of an organization and desks
 * close to the favourites. Organizations that hide booker names only report counts.
 */
@Service()
export class ColleaguesApiService {
  private readonly rb = inject(RequestBuilder);

  /** The favourites by name, each with their next booking in the shared organizations. */
  list(): Observable<FavouriteColleagueDto[]> {
    return this.rb.get<FavouriteColleagueDto[]>(FloorPlansApi.QUERY_COLLEAGUES);
  }

  /**
   * Marks an employee of one's organizations as favourite; adding a favourite again keeps it.
   * Answers 400 `VALIDATION_ERROR` for others and for oneself (`COLLEAGUE_SELF`).
   */
  add(colleagueId: string): Observable<FavouriteColleagueDto> {
    return this.rb
      .put<
        ProcessResponseDto<FavouriteColleagueDto>,
        Record<string, never>
      >(FloorPlansApi.COMMAND_COLLEAGUE, { value: {} }, { path: { colleagueId } })
      .pipe(map(response => response.data));
  }

  remove(colleagueId: string): Observable<void> {
    return this.rb.delete<void>(FloorPlansApi.COMMAND_COLLEAGUE, {
      path: { colleagueId },
    });
  }

  /** Per floor plan the booked desks per half day and, if names are visible, who is there. */
  officePresence(
    organizationId: string,
    date: string
  ): Observable<OfficePresenceDto> {
    return this.rb.get<OfficePresenceDto>(FloorPlansApi.QUERY_OFFICE_PRESENCE, {
      path: { id: organizationId },
      query: { date },
    });
  }

  /** Free desks near favourites who are in the office in an overlapping slot, closest first. */
  suggestions(
    organizationId: string,
    date: string,
    slot: DeskBookingSlot
  ): Observable<DeskSuggestionDto[]> {
    return this.rb.get<DeskSuggestionDto[]>(
      FloorPlansApi.QUERY_DESK_SUGGESTIONS,
      {
        path: { id: organizationId },
        query: { date, slot },
      }
    );
  }
}
