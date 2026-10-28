import { Component, computed, input, model, signal } from '@angular/core';
import { FormFieldControl } from '@eam-js/components/form-field';
import { Tag } from '@eam-js/components/tag';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { normalizeTag } from '../model/document-meta';

let nextId = 0;

/**
 * Editable list of tags as chips. Type and press Enter, comma or space to
 * add a tag; known tags are suggested.
 */
@Component({
  selector: 'document-tags-input',
  imports: [TranslocoDirective, Tag],
  template: `
    <ng-container *transloco="let t; prefix: 'documents.tags'">
      @for (tag of tags(); track tag) {
        <vx-tag
          removable
          [removeLabel]="t('remove', { tag })"
          (removed)="remove(tag)"
        >
          #{{ tag }}
        </vx-tag>
      }
      <input
        class="placeholder:text-muted-foreground min-w-24 grow bg-transparent py-0.5 text-sm outline-none"
        [attr.aria-label]="t('add')"
        [attr.list]="listId"
        [id]="inputId()"
        [placeholder]="tags().length ? '' : t('add')"
        [value]="draft()"
        (blur)="commit()"
        (input)="onInput($event)"
        (keydown)="onKeydown($event)"
      />
      <datalist [id]="listId">
        @for (tag of available(); track tag) {
          <option [value]="tag"></option>
        }
      </datalist>
    </ng-container>
  `,
  providers: [{ provide: FormFieldControl, useExisting: DocumentTagsInput }],
  host: {
    class:
      'border-input focus-within:border-ring focus-within:ring-ring/50 flex min-h-9 flex-wrap items-center gap-1.5 rounded-md border px-2 py-1 shadow-xs focus-within:ring-[3px]',
  },
})
export class DocumentTagsInput extends FormFieldControl {
  readonly tags = model<string[]>([]);
  /** Known tags offered while typing. */
  readonly suggestions = input<string[]>([]);
  readonly inputId = input<string>();

  protected readonly listId = `document-tag-suggestions-${nextId++}`;
  protected readonly draft = signal('');
  protected readonly available = computed(() => {
    const current = new Set(this.tags());
    return this.suggestions().filter(tag => !current.has(tag));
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
      input.value = '';
    } else if (/[,\s]$/.test(value)) {
      this.draft.set(value.slice(0, -1));
      this.commit();
      input.value = '';
    } else {
      this.draft.set(value);
    }
  }

  protected onKeydown(event: KeyboardEvent) {
    if (event.key === 'Enter') {
      event.preventDefault();
      this.commit();
    } else if (event.key === 'Backspace' && !this.draft()) {
      this.tags.update(tags => tags.slice(0, -1));
    }
  }

  /** Adds the typed tag, if any. */
  commit() {
    const tag = normalizeTag(this.draft());
    this.draft.set('');
    if (tag && !this.tags().includes(tag)) {
      this.tags.update(tags => [...tags, tag]);
    }
  }

  protected remove(tag: string) {
    this.tags.update(tags => tags.filter(t => t !== tag));
  }
}
