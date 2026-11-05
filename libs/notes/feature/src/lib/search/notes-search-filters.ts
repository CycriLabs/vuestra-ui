import { Component, computed, inject, model } from '@angular/core';
import { Checkbox } from '@vuestra/components/checkbox';
import { Label } from '@vuestra/components/form-field';
import {
  Select,
  SelectLabelDef,
  SelectOptionDef,
} from '@vuestra/components/select';
import { Tag } from '@vuestra/components/tag';
import { injectQuery } from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { NOTE_TYPES, NoteStatus, NoteType } from '@vuestra/notes/api';
import { NotesWorkspaceRepository } from '@vuestra/notes/data-access';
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
        type="button"
        vx-tag
        [selected]="!type()"
        (click)="type.set(null)"
      >
        {{ t('search.all-types') }}
      </button>
      @for (option of types; track option) {
        <button
          type="button"
          vx-tag
          [prependIcon]="icon(option)"
          [selected]="type() === option"
          (click)="type.set(type() === option ? null : option)"
        >
          {{ t(typeKey(option)) }}
        </button>
      }
      <vx-select
        bindLabel="label"
        bindValue="id"
        class="w-56"
        [ariaLabel]="t('search.notebook')"
        [items]="notebookOptions()"
        [placeholder]="t('search.any-notebook')"
        [(value)]="notebookId"
      />
      <vx-select
        bindLabel="name"
        bindValue="name"
        class="w-48"
        [ariaLabel]="t('search.tag')"
        [items]="tags()"
        [placeholder]="t('search.any-tag')"
        [(value)]="tag"
      >
        <ng-template let-option vxSelectLabel>#{{ option.name }}</ng-template>
        <ng-template let-option vxSelectOption>#{{ option.name }}</ng-template>
      </vx-select>
      <span class="flex items-center gap-1.5">
        <vx-checkbox
          id="notes-search-archived"
          [checked]="status() === 'ARCHIVED'"
          (checkedChange)="status.set($event ? 'ARCHIVED' : 'ACTIVE')"
        />
        <label for="notes-search-archived" vxLabel>
          {{ t('search.archived') }}
        </label>
      </span>
      <span class="flex items-center gap-1.5">
        <vx-checkbox
          id="notes-search-records"
          [checked]="!standalone()"
          (checkedChange)="standalone.set(!$event)"
        />
        <label for="notes-search-records" vxLabel>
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
