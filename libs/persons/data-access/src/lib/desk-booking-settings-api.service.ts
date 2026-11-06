import { inject, Service } from '@angular/core';
import { ProcessRequestDto, ProcessResponseDto } from '@vuestra/backend/api';
import { RequestBuilder } from '@vuestra/core/http';
import {
  DeskBookingSettingsDto,
  FloorPlansApi,
  UpdateDeskBookingSettingsDto,
} from '@vuestra/persons/api';
import { map, Observable } from 'rxjs';

export const DESK_BOOKING_SETTINGS_KEYS = {
  all: () => ['desk-booking-settings'] as const,
  organization: (organizationId: string) =>
    [...DESK_BOOKING_SETTINGS_KEYS.all(), organizationId] as const,
};

/**
 * Desk booking settings of an organization of the current person. Members read them; updates
 * need the role admin or owner (403 otherwise) and an active organization.
 */
@Service()
export class DeskBookingSettingsApiService {
  private readonly rb = inject(RequestBuilder);

  /** The settings, or the defaults if the organization has none. */
  read(organizationId: string): Observable<DeskBookingSettingsDto> {
    return this.rb.get<DeskBookingSettingsDto>(
      FloorPlansApi.QUERY_DESK_BOOKING_SETTINGS,
      { path: { id: organizationId } }
    );
  }

  update(
    organizationId: string,
    payload: ProcessRequestDto<UpdateDeskBookingSettingsDto>
  ): Observable<DeskBookingSettingsDto> {
    return this.rb
      .put<
        ProcessResponseDto<DeskBookingSettingsDto>,
        ProcessRequestDto<UpdateDeskBookingSettingsDto>
      >(FloorPlansApi.COMMAND_DESK_BOOKING_SETTINGS, { value: payload }, { path: { id: organizationId } })
      .pipe(map(response => response.data));
  }
}
