import { HttpContext } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import {
  CollectionDto,
  ProcessRequestDto,
  ProcessResponseDto,
} from '@vuestra/backend/api';
import { RequestBuilder } from '@vuestra/core/http';
import {
  CompleteSprintDto,
  CreateSprintDto,
  ProjectSprintsApi,
  SprintCompletionDto,
  SprintDto,
  SprintsRequestParamDto,
  StartSprintDto,
  UpdateSprintDto,
} from '@vuestra/projects/api';
import { map, Observable } from 'rxjs';

export const PROJECT_SPRINTS_KEYS = {
  all: () => ['projectSprints'] as const,
  sprints: (projectSlug: string) =>
    [...PROJECT_SPRINTS_KEYS.all(), projectSlug] as const,
  sprint: (projectSlug: string, sprintId: string) =>
    [...PROJECT_SPRINTS_KEYS.sprints(projectSlug), sprintId] as const,
};

/**
 * Sprints of Scrum-enabled projects. The issues of a sprint and the backlog
 * are read with the `sprint` and `backlog` filters of the project issues.
 */
@Service()
export class ProjectSprintsApiService {
  private readonly rb = inject(RequestBuilder);

  create(
    projectSlug: string,
    payload: ProcessRequestDto<CreateSprintDto>
  ): Observable<SprintDto> {
    return this.rb
      .post<ProcessResponseDto<SprintDto>, ProcessRequestDto<CreateSprintDto>>(
        ProjectSprintsApi.COMMAND_SPRINTS,
        { value: payload },
        {
          path: { projectSlug },
        }
      )
      .pipe(map(response => response.data));
  }

  read(
    projectSlug: string,
    params?: SprintsRequestParamDto
  ): Observable<CollectionDto<SprintDto>> {
    return this.rb.get<CollectionDto<SprintDto>>(
      ProjectSprintsApi.QUERY_SPRINTS,
      {
        path: { projectSlug },
        query: params,
      }
    );
  }

  readOne(
    projectSlug: string,
    sprintId: string,
    options?: { context?: HttpContext }
  ): Observable<SprintDto> {
    return this.rb.get<SprintDto>(ProjectSprintsApi.QUERY_SPRINT, {
      path: { projectSlug, id: sprintId },
      context: options?.context,
    });
  }

  update(
    projectSlug: string,
    sprintId: string,
    payload: ProcessRequestDto<UpdateSprintDto>
  ): Observable<void> {
    return this.rb.post<void, ProcessRequestDto<UpdateSprintDto>>(
      ProjectSprintsApi.COMMAND_SPRINT,
      { value: payload },
      {
        path: { projectSlug, id: sprintId },
      }
    );
  }

  /**
   * Deletes a planned sprint; its issues are moved into the backlog.
   */
  delete(projectSlug: string, sprintId: string): Observable<void> {
    return this.rb.delete<void>(ProjectSprintsApi.COMMAND_SPRINT, {
      path: { projectSlug, id: sprintId },
    });
  }

  start(
    projectSlug: string,
    sprintId: string,
    payload: ProcessRequestDto<StartSprintDto>
  ): Observable<SprintDto> {
    return this.rb
      .post<ProcessResponseDto<SprintDto>, ProcessRequestDto<StartSprintDto>>(
        ProjectSprintsApi.COMMAND_START_SPRINT,
        { value: payload },
        {
          path: { projectSlug, id: sprintId },
        }
      )
      .pipe(map(response => response.data));
  }

  complete(
    projectSlug: string,
    sprintId: string,
    payload: ProcessRequestDto<CompleteSprintDto>
  ): Observable<SprintCompletionDto> {
    return this.rb
      .post<
        ProcessResponseDto<SprintCompletionDto>,
        ProcessRequestDto<CompleteSprintDto>
      >(
        ProjectSprintsApi.COMMAND_COMPLETE_SPRINT,
        { value: payload },
        {
          path: { projectSlug, id: sprintId },
        }
      )
      .pipe(map(response => response.data));
  }
}
