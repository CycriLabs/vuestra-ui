import { inject, Service } from '@angular/core';
import {
  CollectionDto,
  ProcessRequestDto,
  ProcessResponseDto,
} from '@eam-js/backend/api';
import { RequestBuilder } from '@eam-js/core/http';
import {
  CreateNotebookDto,
  NotebookDto,
  NotesApi,
  UpdateNotebookDto,
} from '@eam-js/notes/api';
import { map, Observable } from 'rxjs';

export const NOTEBOOKS_KEYS = {
  all: () => ['notebooks'] as const,
};

@Service()
export class NotebooksApiService {
  private readonly rb = inject(RequestBuilder);

  read(): Observable<CollectionDto<NotebookDto>> {
    return this.rb.get<CollectionDto<NotebookDto>>(NotesApi.QUERY_NOTEBOOKS, {
      query: { $top: 1000 },
    });
  }

  create(
    payload: ProcessRequestDto<CreateNotebookDto>
  ): Observable<NotebookDto> {
    return this.rb
      .post<
        ProcessResponseDto<NotebookDto>,
        ProcessRequestDto<CreateNotebookDto>
      >(NotesApi.COMMAND_NOTEBOOKS, { value: payload })
      .pipe(map(response => response.data));
  }

  update(
    id: string,
    payload: ProcessRequestDto<UpdateNotebookDto>
  ): Observable<NotebookDto> {
    return this.rb
      .patch<
        ProcessResponseDto<NotebookDto>,
        ProcessRequestDto<UpdateNotebookDto>
      >(NotesApi.COMMAND_NOTEBOOK, { value: payload }, { path: { id } })
      .pipe(map(response => response.data));
  }

  delete(id: string): Observable<void> {
    return this.rb
      .delete<ProcessResponseDto<void>>(NotesApi.COMMAND_NOTEBOOK, {
        path: { id },
      })
      .pipe(map(() => undefined));
  }
}
