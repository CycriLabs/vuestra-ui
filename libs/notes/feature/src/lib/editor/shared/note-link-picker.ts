import {
  Component,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { AutofocusDirective } from '@vuestra/components/autofocus';
import { ClickOutside } from '@vuestra/components/click-outside';
import { Icon } from '@vuestra/components/icon';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { displayName } from '../../model/display-name';
import { fuzzyScore } from '../../model/highlight';
import { typeIcon } from '../../model/note-meta';
import { NotesActions } from '../../state/notes-actions';
import { injectNoteLookup } from './inject-note-titles';

export interface PickedNote {
  id: string;
  title: string;
}

const MAX_RESULTS = 8;

/**
 * Small popup to choose a note to link to, opened by typing `[[` or from
 * insert menus. Can create the note on the fly.
 */
@Component({
  selector: 'note-link-picker',
  imports: [TranslocoDirective, AutofocusDirective, ClickOutside, Icon],
  template: `
    <div
      *transloco="let t; prefix: 'notesApp'"
      class="bg-background flex w-80 flex-col overflow-hidden rounded-xl border shadow-xl"
      (clickOutside)="cancelled.emit()"
    >
      <input
        class="border-b px-3 py-2 text-sm outline-none"
        vxAutofocus
        [attr.aria-label]="t('link.search')"
        [placeholder]="t('link.search')"
        [value]="query()"
        (input)="onInput($any($event.target).value)"
        (keydown)="onKeydown($event)"
      />
      <div class="flex max-h-72 flex-col overflow-y-auto p-1" role="listbox">
        @for (option of options(); track option.id) {
          <button
            class="flex items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm"
            role="option"
            type="button"
            [attr.aria-selected]="$index === active()"
            [class.bg-muted]="$index === active()"
            (click)="choose($index)"
            (mousemove)="active.set($index)"
          >
            <vx-icon class="text-muted-foreground" size="s">{{
              option.icon
            }}</vx-icon>
            <span class="grow truncate">{{
              option.title || t('untitled')
            }}</span>
          </button>
        }
        @if (query().trim()) {
          <button
            class="text-primary flex items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm"
            role="option"
            type="button"
            [attr.aria-selected]="active() === options().length"
            [class.bg-muted]="active() === options().length"
            (click)="choose(options().length)"
          >
            <vx-icon size="s">add</vx-icon>
            <span class="grow truncate">{{
              t('link.create', { title: query().trim() })
            }}</span>
          </button>
        }
      </div>
    </div>
  `,
})
export class NoteLinkPicker {
  readonly excludeId = input<string | null>(null);
  readonly picked = output<PickedNote>();
  readonly cancelled = output<void>();

  private readonly actions = inject(NotesActions);
  private readonly lookup = injectNoteLookup();

  protected readonly query = signal('');
  protected readonly active = signal(0);

  protected readonly options = computed(() => {
    const query = this.query().trim();
    const notes = [...this.lookup.byId().values()].filter(
      note => note.id !== this.excludeId()
    );
    const ranked = query
      ? notes
          .map(note => ({
            note,
            score: fuzzyScore(displayName(note.name), query),
          }))
          .filter(({ score }) => score >= 0)
          .sort((a, b) => b.score - a.score)
          .map(({ note }) => note)
      : notes;
    return ranked.slice(0, MAX_RESULTS).map(note => ({
      id: note.id,
      title: displayName(note.name),
      icon: typeIcon(note.type),
    }));
  });

  protected onInput(value: string) {
    this.query.set(value);
    this.active.set(0);
  }

  protected onKeydown(event: KeyboardEvent) {
    const count = this.options().length + (this.query().trim() ? 1 : 0);
    if (event.key === 'ArrowDown') {
      this.active.update(i => (i + 1) % Math.max(1, count));
    } else if (event.key === 'ArrowUp') {
      this.active.update(i => (i - 1 + count) % Math.max(1, count));
    } else if (event.key === 'Enter') {
      this.choose(this.active());
    } else if (event.key === 'Escape') {
      this.cancelled.emit();
    } else {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
  }

  protected async choose(index: number) {
    const option = this.options()[index];
    if (option) {
      this.picked.emit({ id: option.id, title: option.title || '…' });
      return;
    }
    const title = this.query().trim();
    if (title) {
      const note = await this.actions.create('PAGE', {
        name: title,
        notebookId: null,
        stay: true,
      });
      this.picked.emit({ id: note.id, title });
    }
  }
}
