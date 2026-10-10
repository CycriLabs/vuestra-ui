import { Component, computed, inject, model } from '@angular/core';
import { Checkbox } from '@eam-js/components/checkbox';
import { Label } from '@eam-js/components/form-field';
import {
  Select,
  SelectLabelDef,
  SelectOptionDef,
} from '@eam-js/components/select';
import { Tag } from '@eam-js/components/tag';
import { injectQuery } from '@eam-js/core/http';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { NOTE_TYPES, NoteStatus, NoteType } from '@eam-js/notes/api';
import { NotesWorkspaceRepository } from '@eam-js/notes/data-access';
import { typeIcon, typeKey } from '../model/note-meta';
import { injectNotebooks, notebookPath } from '../state/inject-notebooks';

/** Filters of the search: type, notebook, tag, archived and records. */
@Component({
  selector: 'notes-search-filters',
  imports: [
    TranslocoDirective,
    Checkbox,
    Label,
    Select,
    SelectLabelDef,
    SelectOptionDef,
    Tag,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'notesApp'">
      <button
        eamx-tag
        type="button"
        [selected]="!type()"
        (click)="type.set(null)"
      >
        {{ t('search.all-types') }}
      </button>
      @for (option of types; track option) {
        <button
          eamx-tag
          type="button"
          [prependIcon]="icon(option)"
          [selected]="type() === option"
          (click)="type.set(type() === option ? null : option)"
        >
          {{ t(typeKey(option)) }}
        </button>
      }
      <eamx-select
        bindLabel="label"
        bindValue="id"
        class="w-56"
        [ariaLabel]="t('search.notebook')"
        [items]="notebookOptions()"
        [placeholder]="t('search.any-notebook')"
        [(value)]="notebookId"
      />
      <eamx-select
        bindLabel="name"
        bindValue="name"
        class="w-48"
        [ariaLabel]="t('search.tag')"
        [items]="tags()"
        [placeholder]="t('search.any-tag')"
        [(value)]="tag"
      >
        <ng-template eamxSelectLabel let-option>#{{ option.name }}</ng-template>
        <ng-template eamxSelectOption let-option
          >#{{ option.name }}</ng-template
        >
      </eamx-select>
      <span class="flex items-center gap-1.5">
        <eamx-checkbox
          id="notes-search-archived"
          [checked]="status() === 'ARCHIVED'"
          (checkedChange)="status.set($event ? 'ARCHIVED' : 'ACTIVE')"
        />
        <label eamxLabel for="notes-search-archived">
          {{ t('search.archived') }}
        </label>
      </span>
      <span class="flex items-center gap-1.5">
        <eamx-checkbox
          id="notes-search-records"
          [checked]="!standalone()"
          (checkedChange)="standalone.set(!$event)"
        />
        <label eamxLabel for="notes-search-records">
          {{ t('search.records') }}
        </label>
      </span>
    </ng-container>
  `,
  host: { class: 'flex flex-wrap items-center gap-2 text-sm' },
})
export class NotesSearchFilters {
  private readonly repository = inject(NotesWorkspaceRepository);
  private readonly notebooks = injectNotebooks();

  readonly type = model<NoteType | null>(null);
  readonly notebookId = model<string | null>(null);
  readonly tag = model<string | null>(null);
  readonly status = model<NoteStatus>('ACTIVE');
  /** Whether to leave out notes attached to records. */
  readonly standalone = model(true);

  protected readonly types = NOTE_TYPES;

  private readonly tagsQuery = injectQuery(() => this.repository.tags());
  protected readonly tags = computed(() => this.tagsQuery.data()?.data ?? []);
  protected readonly notebookOptions = computed(() => {
    const byId = this.notebooks.byId();
    return this.notebooks
      .list()
      .map(n => ({ id: n.id, label: notebookPath(n, byId) }))
      .sort((a, b) => a.label.localeCompare(b.label));
  });

  protected icon(type: NoteType) {
    return typeIcon(type);
  }

  protected typeKey(type: NoteType) {
    return typeKey(type);
  }
}
