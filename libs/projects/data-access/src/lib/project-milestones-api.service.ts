import { HttpContext } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  RequestBuilder,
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
  private readonly rb = inject(RequestBuilder);

  create(
    projectSlug: string,
    payload: ProcessRequestDto<CreateMilestoneDto>
  ): Observable<MilestoneDto> {
    return this.rb
      .post<
        ProcessResponseDto<MilestoneDto>,
        ProcessRequestDto<CreateMilestoneDto>
      >(
        ProjectMilestonesApi.COMMAND_MILESTONES,
        { value: payload },
        {
          path: { projectSlug },
        }
      )
      .pipe(map(response => response.data));
  }

  read(
    projectSlug: string,
    collectionParams?: MilestonesRequestParamDTO
  ): Observable<CollectionDto<MilestoneDto>> {
    return this.rb.get<CollectionDto<MilestoneDto>>(
      ProjectMilestonesApi.QUERY_MILESTONES,
      {
        path: { projectSlug },
        query: collectionParams,
      }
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
    return this.rb.get<MilestoneDto>(ProjectMilestonesApi.QUERY_MILESTONE, {
      path: { projectSlug, id: businessId },
      context: options?.context,
      query: options?.collectionParams,
    });
  }

  update(
    projectSlug: string,
    businessId: string,
    payload: ProcessRequestDto<UpdateMilestoneDto>
  ): Observable<void> {
    return this.rb.post<void, ProcessRequestDto<UpdateMilestoneDto>>(
      ProjectMilestonesApi.COMMAND_MILESTONE,
      {
        value: payload,
      },
      {
        path: { projectSlug, id: businessId },
      }
    );
  }

  delete(projectSlug: string, businessId: string): Observable<void> {
    return this.rb.delete<void>(ProjectMilestonesApi.COMMAND_MILESTONE, {
      path: { projectSlug, id: businessId },
    });
  }
}
