import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Tag } from '@vuestra/components/tag';
import { injectQuery } from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { NotesWorkspaceRepository } from '@vuestra/notes/data-access';
import { normalizeTag } from '../../model/note-meta';
import { NoteEditorStore } from '../note-editor-store';

/** Inline tag chips; type and press Enter, comma or space to add. */
@Component({
  selector: 'tag-editor',
  imports: [RouterLink, TranslocoDirective, Tag],
  template: `
    <ng-container *transloco="let t; prefix: 'notesApp.tags'">
      @for (tag of store.tags(); track tag) {
        <vx-tag
          removable
          [removeLabel]="t('remove', { tag })"
          (removed)="remove(tag)"
        >
          <a class="hover:underline" [routerLink]="['/notes/tag', tag]"
            >#{{ tag }}</a
          >
        </vx-tag>
      }
      <input
        class="placeholder:text-muted-foreground min-w-24 grow bg-transparent py-0.5 text-xs outline-none"
        list="notes-tag-suggestions"
        [attr.aria-label]="t('add')"
        [placeholder]="store.tags().length ? '' : t('add')"
        [value]="draft()"
        (blur)="commit()"
        (input)="onInput($event)"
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

  protected onInput(event: Event) {
    const input = event.target as HTMLInputElement;
    const value = input.value;
    // a picked suggestion replaces the text; add it right away
    if (
      !(event instanceof InputEvent) ||
      event.inputType === 'insertReplacementText'
    ) {
      this.draft.set(value);
      this.commit();
      // the draft may not change from Angular's view, so clear the field here
      input.value = '';
    } else if (/[,\s]$/.test(value)) {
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
