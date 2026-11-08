import { inject, Service } from '@angular/core';
import { RequestBuilder } from '@vuestra/core/http';
import {
  DeskAnalyticsRequestDto,
  FloorPlansApi,
  OccupancyDto,
  PresenceReportDto,
} from '@vuestra/persons/api';
import { Observable } from 'rxjs';

export const DESK_ANALYTICS_KEYS = {
  all: () => ['desk-analytics'] as const,
  occupancy: (organizationId: string, request: DeskAnalyticsRequestDto) =>
    [
      ...DESK_ANALYTICS_KEYS.all(),
      'occupancy',
      organizationId,
      request,
    ] as const,
  presence: (organizationId: string, request: DeskAnalyticsRequestDto) =>
    [
      ...DESK_ANALYTICS_KEYS.all(),
      'presence',
      organizationId,
      request,
    ] as const,
};

/**
 * Occupancy and presence report of the floor plans of an organization, for its admins and
 * owners. Invalid ranges answer 400 `VALIDATION_ERROR` with `ANALYTICS_RANGE_INVALID`, a turned
 * off presence report with `PRESENCE_REPORT_DISABLED`.
 */
@Service()
export class DeskAnalyticsApiService {
  private readonly rb = inject(RequestBuilder);

  /** At most 366 days. */
  occupancy(
    organizationId: string,
    request: DeskAnalyticsRequestDto
  ): Observable<OccupancyDto> {
    return this.rb.get<OccupancyDto>(FloorPlansApi.QUERY_OCCUPANCY, {
      path: { id: organizationId },
      query: query(request),
    });
  }

  /** The occupancy per day and floor plan as CSV. */
  exportOccupancy(
    organizationId: string,
    request: DeskAnalyticsRequestDto
  ): Observable<Blob> {
    return this.rb.get<Blob>(FloorPlansApi.QUERY_OCCUPANCY_EXPORT, {
      path: { id: organizationId },
      query: query(request),
      responseType: 'blob',
    });
  }

  /** At most 93 days. */
  presence(
    organizationId: string,
    request: DeskAnalyticsRequestDto
  ): Observable<PresenceReportDto> {
    return this.rb.get<PresenceReportDto>(FloorPlansApi.QUERY_PRESENCE_REPORT, {
      path: { id: organizationId },
      query: query(request),
    });
  }

  /** The presence report as CSV, one row per person and one column per day. */
  exportPresence(
    organizationId: string,
    request: DeskAnalyticsRequestDto
  ): Observable<Blob> {
    return this.rb.get<Blob>(FloorPlansApi.QUERY_PRESENCE_REPORT_EXPORT, {
      path: { id: organizationId },
      query: query(request),
      responseType: 'blob',
    });
  }
}

function query({ from, to, floorPlan, type }: DeskAnalyticsRequestDto) {
  return {
    from,
    to,
    ...(floorPlan ? { floorPlan } : {}),
    ...(type && type !== 'DESK' ? { type } : {}),
  };
}
