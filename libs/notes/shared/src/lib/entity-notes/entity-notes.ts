import {
  Component,
  computed,
  inject,
  input,
  linkedSignal,
} from '@angular/core';
import { Button } from '@eam-js/components/button';
import { ConfirmationService } from '@eam-js/components/confirmation-dialog';
import { EmptyState } from '@eam-js/components/empty-state';
import { Icon } from '@eam-js/components/icon';
import { ApiErrorBox } from '@eam-js/components/notification';
import { SkeletonDirective } from '@eam-js/components/skeleton';
import { injectMutation, injectQuery } from '@eam-js/core/http';
import { provideI18nFeatureScope, TranslocoDirective } from '@eam-js/core/i18n';
import { NoteBusinessEntity, NoteDto } from '@eam-js/notes/api';
import { NotesRepository } from '@eam-js/notes/data-access';
import { NoteCard, NoteForm, NoteFormValue } from '@eam-js/notes/ui';
import { truthy } from '@eam-js/utilities/rxjs';

const NEW_NOTE = 'new';

/**
 * Lists the notes attached to a business entity and allows to create, edit and
 * delete them.
 *
 * @example
 * <entity-notes
 *   businessModule="ACCOUNTING"
 *   businessType="ACCOUNT_TRANSACTION"
 *   [businessIdentifier]="transaction().id"
 * />
 */
@Component({
  selector: 'entity-notes',
  imports: [
    TranslocoDirective,
    ApiErrorBox,
    Button,
    EmptyState,
    Icon,
    SkeletonDirective,
    NoteCard,
    NoteForm,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'notes'">
      <div class="flex flex-col gap-3">
        @if (notesQuery.isError()) {
          <eamx-api-error-box [query]="notesQuery" />
        }
        @if (createMutation.isError()) {
          <eamx-api-error-box [mutation]="createMutation" />
        }
        @if (updateMutation.isError()) {
          <eamx-api-error-box [mutation]="updateMutation" />
        }
        @if (deleteMutation.isError()) {
          <eamx-api-error-box [mutation]="deleteMutation" />
        }

        @if (notesQuery.isPending()) {
          <div
            *eamxSkeleton="true; repeat: 3; className: 'mb-2'; height: '60px'"
          ></div>
        }

        @if (notesQuery.isSuccess()) {
          @if (editing() === newNote) {
            <note-form
              [pending]="createMutation.isPending()"
              (cancelled)="stopEditing()"
              (saved)="create($event)"
            />
          } @else if (notes().length !== 0) {
            <div class="flex justify-end">
              <button
                eamxButton
                size="sm"
                variant="outline"
                (click)="startEditing(newNote)"
              >
                <eamx-icon>add</eamx-icon>
                {{ t('add') }}
              </button>
            </div>
          }

          @for (note of notes(); track note.id) {
            @if (editing() === note.id) {
              <note-form
                [note]="note"
                [pending]="updateMutation.isPending()"
                (cancelled)="stopEditing()"
                (saved)="update(note, $event)"
              />
            } @else {
              <note-card
                [disabled]="deleteMutation.isPending()"
                [note]="note"
                (delete)="remove(note)"
                (edit)="startEditing(note.id)"
              />
            }
          } @empty {
            @if (editing() !== newNote) {
              <eamx-empty-state
                [text]="t('no-notes-description')"
                [title]="t('no-notes')"
              >
                <ng-container slot="actions">
                  <button
                    eamxButton
                    [attr.aria-label]="t('add')"
                    (click)="startEditing(newNote)"
                  >
                    <eamx-icon>add</eamx-icon>
                  </button>
                </ng-container>
              </eamx-empty-state>
            }
          }
        }
      </div>
    </ng-container>
  `,
  providers: [
    provideI18nFeatureScope('notes', lang => import(`../../i18n/${lang}.json`)),
  ],
})
export class EntityNotes {
  readonly businessModule = input.required<string>();
  readonly businessType = input.required<string>();
  readonly businessIdentifier = input.required<string>();

  private readonly repository = inject(NotesRepository);
  private readonly confirmationService = inject(ConfirmationService);

  private readonly entity = computed<NoteBusinessEntity>(() => ({
    businessModule: this.businessModule(),
    businessType: this.businessType(),
    businessIdentifier: this.businessIdentifier(),
  }));

  protected readonly notesQuery = injectQuery(() =>
    this.repository.entityNotes(this.entity())
  );
  protected readonly createMutation = injectMutation(() =>
    this.repository.createNote()
  );
  protected readonly updateMutation = injectMutation(() =>
    this.repository.updateNote()
  );
  protected readonly deleteMutation = injectMutation(() =>
    this.repository.deleteNote()
  );

  protected readonly notes = computed(() => this.notesQuery.data()?.data ?? []);

  protected readonly newNote = NEW_NOTE;
  /**
   * {@link NEW_NOTE} while creating a note, the ID of the note being edited or
   * `null`. Resets whenever the business entity changes.
   */
  protected readonly editing = linkedSignal<NoteBusinessEntity, string | null>({
    source: this.entity,
    computation: () => null,
  });

  startEditing(id: string) {
    this.resetMutations();
    this.editing.set(id);
  }

  stopEditing() {
    this.resetMutations();
    this.editing.set(null);
  }

  create({ name, content }: NoteFormValue) {
    const notes = this.notes();
    const orderIndex = notes.length
      ? Math.max(...notes.map(note => note.orderIndex)) + 1
      : 0;

    this.createMutation.mutate(
      {
        ...this.entity(),
        name,
        content,
        orderIndex,
        status: 'ACTIVE',
      },
      { onSuccess: () => this.editing.set(null) }
    );
  }

  update(note: NoteDto, { name, content }: NoteFormValue) {
    this.updateMutation.mutate(
      { note, payload: { name, content } },
      { onSuccess: () => this.editing.set(null) }
    );
  }

  remove(note: NoteDto) {
    this.resetMutations();
    this.confirmationService
      .open({
        title: 'notes.delete-title',
        message: 'notes.delete-message',
        params: { name: note.name },
      })
      .pipe(truthy())
      .subscribe(() => this.deleteMutation.mutate(note));
  }

  private resetMutations() {
    this.createMutation.reset();
    this.updateMutation.reset();
    this.deleteMutation.reset();
  }
}
