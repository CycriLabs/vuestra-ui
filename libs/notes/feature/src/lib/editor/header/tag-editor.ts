import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '@eam-js/components/icon';
import { injectQuery } from '@eam-js/core/http';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { NotesWorkspaceRepository } from '@eam-js/notes/data-access';
import { normalizeTag } from '../../model/note-meta';
import { NoteEditorStore } from '../note-editor-store';

/** Inline tag chips; type and press Enter, comma or space to add. */
@Component({
  selector: 'tag-editor',
  imports: [RouterLink, TranslocoDirective, Icon],
  template: `
    <ng-container *transloco="let t; prefix: 'notesApp.tags'">
      @for (tag of store.tags(); track tag) {
        <span
          class="bg-primary-subtle flex items-center gap-0.5 rounded-full py-0.5 pr-1 pl-2 text-xs"
        >
          <a class="hover:underline" [routerLink]="['/notes/tag', tag]"
            >#{{ tag }}</a
          >
          <button
            class="hover:bg-background/60 flex rounded-full"
            type="button"
            [attr.aria-label]="t('remove', { tag })"
            (click)="remove(tag)"
          >
            <eamx-icon size="xs">close</eamx-icon>
          </button>
        </span>
      }
      <input
        class="placeholder:text-on-muted min-w-24 grow bg-transparent py-0.5 text-xs outline-none"
        list="notes-tag-suggestions"
        [attr.aria-label]="t('add')"
        [placeholder]="store.tags().length ? '' : t('add')"
        [value]="draft()"
        (blur)="commit()"
        (input)="onInput($any($event.target).value)"
        (keydown)="onKeydown($event)"
      />
      <datalist id="notes-tag-suggestions">
        @for (tag of suggestions(); track tag) {
          <option [value]="tag"></option>
        }
      </datalist>
    </ng-container>
  `,
  host: { class: 'flex flex-wrap items-center gap-1.5' },
})
export class TagEditor {
  protected readonly store = inject(NoteEditorStore);
  private readonly repository = inject(NotesWorkspaceRepository);
  private readonly tagsQuery = injectQuery(() => this.repository.tags());

  protected readonly draft = signal('');
  protected readonly suggestions = computed(() => {
    const current = new Set(this.store.tags());
    return (this.tagsQuery.data()?.data ?? [])
      .map(tag => tag.name)
      .filter(name => !current.has(name));
  });

  protected onInput(value: string) {
    if (/[,\s]$/.test(value)) {
      this.draft.set(value.slice(0, -1));
      this.commit();
    } else {
      this.draft.set(value);
    }
  }

  protected onKeydown(event: KeyboardEvent) {
    if (event.key === 'Enter') {
      event.preventDefault();
      this.commit();
    } else if (event.key === 'Backspace' && !this.draft()) {
      const tags = this.store.tags();
      if (tags.length) {
        this.store.setTags(tags.slice(0, -1));
      }
    }
  }

  protected commit() {
    const tag = normalizeTag(this.draft());
    this.draft.set('');
    if (tag && !this.store.tags().includes(tag)) {
      this.store.setTags([...this.store.tags(), tag]);
    }
  }

  protected remove(tag: string) {
    this.store.setTags(this.store.tags().filter(t => t !== tag));
  }
}
