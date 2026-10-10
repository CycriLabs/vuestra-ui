import { Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { AutofocusDirective } from '@eam-js/components/autofocus';
import { DIALOG_DATA, DialogRef } from '@eam-js/components/dialog';
import { Icon } from '@eam-js/components/icon';
import { KbdComponent } from '@eam-js/components/kbd';
import { injectQuery } from '@eam-js/core/http';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { NoteSummaryDto } from '@eam-js/notes/api';
import { NotesWorkspaceRepository } from '@eam-js/notes/data-access';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { NoteRow } from '../list/note-row';
import { displayName } from '../model/display-name';
import { fuzzyScore, searchTerms } from '../model/highlight';
import { injectNotebooks } from '../state/inject-notebooks';
import { NotesActions } from '../state/notes-actions';

const MAX_TITLE_RESULTS = 8;
const MAX_CONTENT_RESULTS = 6;

type Entry =
  | {
      kind: 'note';
      note: NoteSummaryDto;
      section: 'recent' | 'title' | 'content';
    }
  | { kind: 'create'; title: string }
  | { kind: 'search'; query: string };

/**
 * Jump to any note by typing a few characters of its title; content matches
 * from the full-text search follow. Enter on "Create" makes a new note.
 */
@Component({
  selector: 'note-switcher',
  imports: [
    TranslocoDirective,
    AutofocusDirective,
    Icon,
    KbdComponent,
    NoteRow,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'notesApp'">
      <div class="flex items-center gap-2 border-b px-4">
        <eamx-icon class="text-on-muted" size="s">search</eamx-icon>
        <input
          class="h-14 grow bg-transparent text-base outline-none"
          eamxAutofocus
          [attr.aria-label]="t('switcher.placeholder')"
          [placeholder]="t('switcher.placeholder')"
          [value]="query()"
          (input)="onInput($any($event.target).value)"
          (keydown)="onKeydown($event)"
        />
        <eamx-kbd size="xs">Esc</eamx-kbd>
      </div>

      <div
        class="flex max-h-[60vh] flex-col overflow-y-auto p-2"
        role="listbox"
      >
        @for (entry of entries(); track $index) {
          @if (sectionStart($index); as section) {
            <div
              class="eamx-text-muted-xs px-3 pt-2 pb-1 font-medium uppercase"
            >
              {{ t('switcher.' + section) }}
            </div>
          }
          <div
            role="option"
            tabindex="-1"
            [attr.aria-selected]="$index === active()"
            (click)="choose(entry, $event)"
            (keydown.enter)="choose(entry, $event)"
            (mousemove)="active.set($index)"
          >
            @switch (entry.kind) {
              @case ('note') {
                <note-row
                  [active]="$index === active()"
                  [compact]="entry.section !== 'content'"
                  [note]="entry.note"
                  [notebooks]="notebooks.byId()"
                  [terms]="terms()"
                />
              }
              @case ('create') {
                <div
                  class="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5"
                  [class.bg-muted]="$index === active()"
                >
                  <eamx-icon class="text-primary" size="s">add</eamx-icon>
                  <span class="grow">{{
                    t('switcher.create', { title: entry.title })
                  }}</span>
                  <eamx-kbd size="xs">Ctrl Enter</eamx-kbd>
                </div>
              }
              @case ('search') {
                <div
                  class="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5"
                  [class.bg-muted]="$index === active()"
                >
                  <eamx-icon class="text-on-muted" size="s"
                    >manage_search</eamx-icon
                  >
                  <span class="grow">{{
                    t('switcher.all-results', { query: entry.query })
                  }}</span>
                </div>
              }
            }
          </div>
        } @empty {
          <p class="eamx-text-muted-sm p-4 text-center">
            {{ t('switcher.empty') }}
          </p>
        }
      </div>
    </ng-container>
  `,
  host: {
    class: 'bg-background block overflow-hidden rounded-xl border shadow-2xl',
  },
})
export class NoteSwitcher {
  private readonly data = inject<{ query?: string } | null>(DIALOG_DATA, {
    optional: true,
  });
  private readonly dialogRef = inject(DialogRef);
  private readonly router = inject(Router);
  private readonly actions = inject(NotesActions);
  private readonly repository = inject(NotesWorkspaceRepository);
  protected readonly notebooks = injectNotebooks();

  protected readonly query = signal(this.data?.query ?? '');
  protected readonly active = signal(0);
  protected readonly terms = computed(() => searchTerms(this.query()));

  private readonly debouncedQuery = toSignal(
    toObservable(this.query).pipe(debounceTime(200), distinctUntilChanged()),
    { initialValue: this.query() }
  );

  private readonly allQuery = injectQuery(() => this.repository.summaries({}));
  private readonly recentQuery = injectQuery(() => this.repository.recent());
  private readonly contentQuery = injectQuery(() => ({
    ...this.repository.summaries({
      search: this.debouncedQuery().trim(),
      $top: 20,
    }),
    enabled: this.debouncedQuery().trim().length >= 2,
  }));

  protected readonly entries = computed<Entry[]>(() => {
    const query = this.query().trim();
    if (!query) {
      const recent = this.recentQuery.data()?.data ?? [];
      const fallback = this.allQuery.data()?.data ?? [];
      const notes = (recent.length ? recent : fallback).slice(0, 12);
      return notes.map(note => ({ kind: 'note', note, section: 'recent' }));
    }

    const all = this.allQuery.data()?.data ?? [];
    const titleMatches = all
      .map(note => ({
        note,
        score: Math.max(
          fuzzyScore(displayName(note.name), query),
          (note.tags ?? []).some(tag =>
            tag.includes(query.replace(/^#/, '').toLowerCase())
          )
            ? 50
            : -1
        ),
      }))
      .filter(({ score }) => score >= 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, MAX_TITLE_RESULTS)
      .map(({ note }) => note);
    const seen = new Set(titleMatches.map(note => note.id));
    const contentMatches = (this.contentQuery.data()?.data ?? [])
      .filter(note => !seen.has(note.id))
      .slice(0, MAX_CONTENT_RESULTS);

    const exact = titleMatches.some(
      note => displayName(note.name).toLowerCase() === query.toLowerCase()
    );
    return [
      ...titleMatches.map(
        note => ({ kind: 'note', note, section: 'title' }) as const
      ),
      ...contentMatches.map(
        note => ({ kind: 'note', note, section: 'content' }) as const
      ),
      ...(exact ? [] : [{ kind: 'create', title: query } as const]),
      { kind: 'search', query } as const,
    ];
  });

  protected sectionStart(index: number): string | null {
    const entries = this.entries();
    const entry = entries[index];
    if (entry.kind !== 'note') {
      return null;
    }
    const previous = entries[index - 1];
    return previous?.kind === 'note' && previous.section === entry.section
      ? null
      : entry.section;
  }

  protected onInput(value: string) {
    this.query.set(value);
    this.active.set(0);
  }

  protected onKeydown(event: KeyboardEvent) {
    const count = this.entries().length;
    if (event.key === 'ArrowDown' || (event.ctrlKey && event.key === 'n')) {
      this.active.update(i => (i + 1) % Math.max(count, 1));
    } else if (
      event.key === 'ArrowUp' ||
      (event.ctrlKey && event.key === 'p')
    ) {
      this.active.update(i => (i - 1 + count) % Math.max(count, 1));
    } else if (event.key === 'Enter') {
      const query = this.query().trim();
      if ((event.ctrlKey || event.metaKey) && query) {
        this.choose({ kind: 'create', title: query });
      } else {
        const entry = this.entries()[this.active()];
        if (entry) {
          this.choose(entry, event);
        }
      }
    } else if (event.key === 'Escape') {
      this.dialogRef.close();
    } else {
      return;
    }
    event.preventDefault();
  }

  protected choose(entry: Entry, event?: Event) {
    event?.preventDefault();
    this.dialogRef.close();
    switch (entry.kind) {
      case 'note':
        this.actions.open(entry.note);
        break;
      case 'create':
        this.actions.create('PAGE', { name: entry.title });
        break;
      case 'search':
        this.router.navigate(['/notes/search'], {
          queryParams: { q: entry.query },
        });
        break;
    }
  }
}
