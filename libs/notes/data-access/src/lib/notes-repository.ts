import { inject, Service } from '@angular/core';
import { createPayload } from '@vuestra/backend/api';
import { mutationOptions, QueryClient, queryOptions } from '@vuestra/core/http';
import {
  CreateNoteDto,
  NoteBusinessEntity,
  NoteDto,
  UpdateNoteDto,
} from '@vuestra/notes/api';
import { lastValueFrom } from 'rxjs';
import { NOTES_KEYS, NotesApiService } from './notes-api.service';

@Service()
export class NotesRepository {
  private readonly queryClient = inject(QueryClient);
  private readonly service = inject(NotesApiService);

  entityNotes(entity: NoteBusinessEntity) {
    return queryOptions({
      queryKey: NOTES_KEYS.entity(entity),
      queryFn: () => lastValueFrom(this.service.readForEntity(entity)),
    });
  }

  createNote() {
    return mutationOptions({
      mutationFn: (payload: CreateNoteDto) =>
        lastValueFrom(this.service.create(createPayload(payload))),
      onSuccess: note => this.invalidate(note),
    });
  }

  updateNote() {
    return mutationOptions({
      mutationFn: ({
        note,
        payload,
      }: {
        note: NoteDto;
        payload: UpdateNoteDto;
      }) => lastValueFrom(this.service.update(note.id, createPayload(payload))),
      onSuccess: note => this.invalidate(note),
    });
  }

  deleteNote() {
    return mutationOptions({
      mutationFn: (note: NoteDto) =>
        lastValueFrom(this.service.delete(note.id)),
      onSuccess: (_, note) => this.invalidate(note),
    });
  }

  private invalidate(note: NoteDto) {
    const { businessModule, businessType, businessIdentifier } = note;
    return this.queryClient.invalidateQueries({
      queryKey:
        businessModule && businessType && businessIdentifier
          ? NOTES_KEYS.entity({
              businessModule,
              businessType,
              businessIdentifier,
            })
          : NOTES_KEYS.all(),
    });
  }
}
