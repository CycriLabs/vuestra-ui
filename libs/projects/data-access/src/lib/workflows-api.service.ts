import { inject, Injectable } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  RequestBuilder,
} from '@eam-js/core/http';
import { ProcessRequestDto, ProcessResponseDto } from '@eam-js/core/processes';
import {
  CreateWorkflowDto,
  WorkflowDto,
  WorkflowsApi,
} from '@eam-js/projects/api';
import { map, Observable } from 'rxjs';

export const WORKFLOWS_KEYS = {
  all: () => ['workflows'] as const,
  criteria: (criteria: CollectionRequestDto) =>
    [...WORKFLOWS_KEYS.all(), 'criteria', criteria] as const,
  workflow: (id: string) => [...WORKFLOWS_KEYS.all(), 'workflow', id] as const,
};

@Injectable({ providedIn: 'root' })
export class WorkflowsApiService {
  private readonly rb = inject(RequestBuilder);

  create(
    request: ProcessRequestDto<CreateWorkflowDto>
  ): Observable<WorkflowDto> {
    return this.rb
      .post<
        ProcessResponseDto<WorkflowDto>,
        ProcessRequestDto<CreateWorkflowDto>
      >(WorkflowsApi.COMMAND_CREATE_WORKFLOW, {
        value: request,
      })
      .pipe(map(response => response.data));
  }

  read(
    collectionParams: CollectionRequestDto
  ): Observable<CollectionDto<WorkflowDto>> {
    return this.rb.get<CollectionDto<WorkflowDto>>(
      WorkflowsApi.QUERY_WORKFLOWS,
      {
        query: collectionParams,
      }
    );
  }

  readOne(id: string): Observable<WorkflowDto> {
    return this.rb.get<WorkflowDto>(WorkflowsApi.QUERY_WORKFLOW, {
      path: { id },
    });
  }
}
