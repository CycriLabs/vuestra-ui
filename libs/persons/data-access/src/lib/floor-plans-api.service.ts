import { inject, Service } from '@angular/core';
import {
  CollectionDto,
  ProcessRequestDto,
  ProcessResponseDto,
} from '@vuestra/backend/api';
import { RequestBuilder } from '@vuestra/core/http';
import {
  CreateFloorPlanClosureDto,
  CreateFloorPlanDto,
  FloorPlanClosureDto,
  FloorPlanDto,
  FloorPlanImageDto,
  FloorPlansApi,
  SaveFloorPlanLayoutDto,
  UpdateFloorPlanDto,
} from '@vuestra/persons/api';
import { map, Observable } from 'rxjs';

export const FLOOR_PLANS_KEYS = {
  all: () => ['floor-plans'] as const,
  organization: (organizationId: string) =>
    [...FLOOR_PLANS_KEYS.all(), organizationId] as const,
  list: (organizationId: string) =>
    [...FLOOR_PLANS_KEYS.organization(organizationId), 'list'] as const,
  floorPlan: (organizationId: string, floorPlanId: string) =>
    [...FLOOR_PLANS_KEYS.organization(organizationId), floorPlanId] as const,
  closures: (organizationId: string, floorPlanId: string) =>
    [
      ...FLOOR_PLANS_KEYS.floorPlan(organizationId, floorPlanId),
      'closures',
    ] as const,
  image: (organizationId: string, floorPlanId: string, imageId: string) =>
    [
      ...FLOOR_PLANS_KEYS.floorPlan(organizationId, floorPlanId),
      'image',
      imageId,
    ] as const,
};

/**
 * Floor plans of an organization of the current person. Members read them; changes need the role
 * admin or owner (403 otherwise). Unknown organizations and floor plans answer 404, rejected
 * layouts 400 with a detail per violation, layouts based on a stale version 409.
 */
@Service()
export class FloorPlansApiService {
  private readonly rb = inject(RequestBuilder);

  /** The floor plans with their floors and number of desks, without layout and desks. */
  list(organizationId: string): Observable<CollectionDto<FloorPlanDto>> {
    return this.rb.get<CollectionDto<FloorPlanDto>>(
      FloorPlansApi.QUERY_FLOOR_PLANS,
      { path: { id: organizationId } }
    );
  }

  /** The floor plan with layout and desks. */
  read(organizationId: string, floorPlanId: string): Observable<FloorPlanDto> {
    return this.rb.get<FloorPlanDto>(FloorPlansApi.QUERY_FLOOR_PLAN, {
      path: { id: organizationId, floorPlanId },
    });
  }

  create(
    organizationId: string,
    payload: ProcessRequestDto<CreateFloorPlanDto>
  ): Observable<FloorPlanDto> {
    return this.rb
      .post<
        ProcessResponseDto<FloorPlanDto>,
        ProcessRequestDto<CreateFloorPlanDto>
      >(FloorPlansApi.COMMAND_FLOOR_PLANS, { value: payload }, { path: { id: organizationId } })
      .pipe(map(response => response.data));
  }

  update(
    organizationId: string,
    floorPlanId: string,
    payload: ProcessRequestDto<UpdateFloorPlanDto>
  ): Observable<FloorPlanDto> {
    return this.rb
      .put<
        ProcessResponseDto<FloorPlanDto>,
        ProcessRequestDto<UpdateFloorPlanDto>
      >(FloorPlansApi.COMMAND_FLOOR_PLAN, { value: payload }, { path: { id: organizationId, floorPlanId } })
      .pipe(map(response => response.data));
  }

  /** Deletes the floor plan with its desks and their bookings. */
  delete(organizationId: string, floorPlanId: string): Observable<void> {
    return this.rb.delete<void>(FloorPlansApi.COMMAND_FLOOR_PLAN, {
      path: { id: organizationId, floorPlanId },
    });
  }

  /** Saves the layout and syncs the desks; returns the floor plan with the new version. */
  saveLayout(
    organizationId: string,
    floorPlanId: string,
    payload: ProcessRequestDto<SaveFloorPlanLayoutDto>
  ): Observable<FloorPlanDto> {
    return this.rb
      .put<
        ProcessResponseDto<FloorPlanDto>,
        ProcessRequestDto<SaveFloorPlanLayoutDto>
      >(FloorPlansApi.COMMAND_LAYOUT, { value: payload }, { path: { id: organizationId, floorPlanId } })
      .pipe(map(response => response.data));
  }

  /** Stores a background image (PNG, JPEG or WebP, at most 10 MB). */
  uploadImage(
    organizationId: string,
    floorPlanId: string,
    file: Blob,
    fileName: string
  ): Observable<FloorPlanImageDto> {
    const data = new FormData();
    data.append('file', file, fileName);
    data.append(
      'payload',
      new Blob(
        [JSON.stringify({ data: { displayName: fileName }, metadata: {} })],
        { type: 'application/json' }
      )
    );
    return this.rb
      .post<
        ProcessResponseDto<FloorPlanImageDto>,
        FormData
      >(FloorPlansApi.COMMAND_IMAGES, { value: data }, { path: { id: organizationId, floorPlanId } })
      .pipe(map(response => response.data));
  }

  downloadImage(
    organizationId: string,
    floorPlanId: string,
    imageId: string
  ): Observable<Blob> {
    return this.rb.get<Blob>(FloorPlansApi.QUERY_IMAGE, {
      path: { id: organizationId, floorPlanId, imageId },
      responseType: 'blob',
    });
  }

  /** Closures of the floor plan ending today or later, by start. */
  closures(
    organizationId: string,
    floorPlanId: string
  ): Observable<FloorPlanClosureDto[]> {
    return this.rb.get<FloorPlanClosureDto[]>(FloorPlansApi.QUERY_CLOSURES, {
      path: { id: organizationId, floorPlanId },
    });
  }

  /** Closes the floor plan for a period; `until` before `from` answers 400. */
  addClosure(
    organizationId: string,
    floorPlanId: string,
    payload: ProcessRequestDto<CreateFloorPlanClosureDto>
  ): Observable<FloorPlanClosureDto> {
    return this.rb
      .post<
        ProcessResponseDto<FloorPlanClosureDto>,
        ProcessRequestDto<CreateFloorPlanClosureDto>
      >(FloorPlansApi.COMMAND_CLOSURES, { value: payload }, { path: { id: organizationId, floorPlanId } })
      .pipe(map(response => response.data));
  }

  removeClosure(
    organizationId: string,
    floorPlanId: string,
    closureId: string
  ): Observable<void> {
    return this.rb.delete<void>(FloorPlansApi.COMMAND_CLOSURE, {
      path: { id: organizationId, floorPlanId, closureId },
    });
  }
}
