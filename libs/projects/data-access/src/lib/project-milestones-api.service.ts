import { HttpClient, HttpContext } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  createOptions,
} from '@eam-js/core/http';
import { ProcessRequestDto, ProcessResponseDto } from '@eam-js/core/processes';
import {
  CreateMilestoneDto,
  MilestoneDto,
  MilestonesRequestParamDTO,
  ProjectMilestonesApi,
  UpdateMilestoneDto,
} from '@eam-js/projects/api';
import { map, Observable } from 'rxjs';

export const PROJECT_MILESTONES_KEYS = {
  all: () => ['projectMilestones'] as const,
  milestones: (projectSlug: string) =>
    [...PROJECT_MILESTONES_KEYS.all(), projectSlug] as const,
  milestone: (projectSlug: string, businessId: string) =>
    [...PROJECT_MILESTONES_KEYS.all(), projectSlug, businessId] as const,
};

@Injectable({ providedIn: 'root' })
export class ProjectMilestonesApiService {
  private readonly http = inject(HttpClient);
  private readonly api = inject(ProjectMilestonesApi);

  create(
    projectSlug: string,
    payload: ProcessRequestDto<CreateMilestoneDto>
  ): Observable<MilestoneDto> {
    return this.http
      .post<
        ProcessResponseDto<MilestoneDto>
      >(this.api.commands.milestones(projectSlug), payload)
      .pipe(map(response => response.data));
  }

  read(
    projectSlug: string,
    collectionParams?: MilestonesRequestParamDTO
  ): Observable<CollectionDto<MilestoneDto>> {
    return this.http.get<CollectionDto<MilestoneDto>>(
      this.api.queries.milestones(projectSlug),
      createOptions({
        collectionParams,
      })
    );
  }

  readOne(
    projectSlug: string,
    businessId: string,
    options?: {
      context?: HttpContext;
      collectionParams?: CollectionRequestDto;
    }
  ): Observable<MilestoneDto> {
    return this.http.get<MilestoneDto>(
      this.api.queries.milestone(projectSlug, businessId),
      createOptions(options)
    );
  }

  update(
    projectSlug: string,
    businessId: string,
    payload: ProcessRequestDto<UpdateMilestoneDto>
  ): Observable<void> {
    return this.http.post<void>(
      this.api.commands.milestone(projectSlug, businessId),
      payload
    );
  }

  delete(projectSlug: string, businessId: string): Observable<void> {
    return this.http.delete<void>(
      this.api.commands.milestone(projectSlug, businessId)
    );
  }
}
