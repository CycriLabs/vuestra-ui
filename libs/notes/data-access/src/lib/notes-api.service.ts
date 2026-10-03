import { inject, Service } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  ProcessRequestDto,
  ProcessResponseDto,
} from '@eam-js/backend/api';
import { RequestBuilder } from '@eam-js/core/http';
import {
  CreateNoteDto,
  NoteBusinessEntity,
  NoteDto,
  NotesApi,
  UpdateNoteDto,
} from '@eam-js/notes/api';
import { map, Observable } from 'rxjs';

export const NOTES_KEYS = {
  all: () => ['notes'] as const,
  entity: ({
    businessModule,
    businessType,
    businessIdentifier,
  }: NoteBusinessEntity) =>
    [
      ...NOTES_KEYS.all(),
      businessModule,
      businessType,
      businessIdentifier,
    ] as const,
  note: (id: string) => [...NOTES_KEYS.all(), id] as const,
};

@Service()
export class NotesApiService {
  private readonly rb = inject(RequestBuilder);

  create(payload: ProcessRequestDto<CreateNoteDto>): Observable<NoteDto> {
    return this.rb
      .post<
        ProcessResponseDto<NoteDto>,
        ProcessRequestDto<CreateNoteDto>
      >(NotesApi.COMMAND_NOTES, { value: payload })
      .pipe(map(response => response.data));
  }

  read(query?: CollectionRequestDto): Observable<CollectionDto<NoteDto>> {
    return this.rb.get<CollectionDto<NoteDto>>(NotesApi.QUERY_NOTES, {
      query,
    });
  }

  readOne(id: string): Observable<NoteDto> {
    return this.rb.get<NoteDto>(NotesApi.QUERY_NOTE, { path: { id } });
  }

  readForEntity(
    entity: NoteBusinessEntity,
    query?: CollectionRequestDto
  ): Observable<CollectionDto<NoteDto>> {
    return this.rb.get<CollectionDto<NoteDto>>(NotesApi.QUERY_ENTITY_NOTES, {
      path: { ...entity },
      query,
    });
  }

  update(
    id: string,
    payload: ProcessRequestDto<UpdateNoteDto>
  ): Observable<NoteDto> {
    return this.rb
      .patch<
        ProcessResponseDto<NoteDto>,
        ProcessRequestDto<UpdateNoteDto>
      >(NotesApi.COMMAND_NOTE, { value: payload }, { path: { id } })
      .pipe(map(response => response.data));
  }

  delete(id: string): Observable<void> {
    return this.rb.delete<void>(NotesApi.COMMAND_NOTE, {
      path: { id },
    });
  }
}
