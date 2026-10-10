import { Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { AutofocusDirective } from '@eam-js/components/autofocus';
import { Icon } from '@eam-js/components/icon';
import { isTypingInForm } from '@eam-js/components/hotkeys';
import { ApiErrorBox } from '@eam-js/components/notification';
import { SkeletonDirective } from '@eam-js/components/skeleton';
import { injectQuery } from '@eam-js/core/http';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { NOTE_TYPES, NoteStatus, NoteType } from '@eam-js/notes/api';
import { NotesWorkspaceRepository } from '@eam-js/notes/data-access';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { NoteRow } from '../list/note-row';
import { searchTerms } from '../model/highlight';
import { typeIcon, typeKey } from '../model/note-meta';
import { injectNotebooks, notebookPath } from '../state/inject-notebooks';

/**
 * Full-text search across titles, text, handwriting labels, research
 * sources and PDF contents, with filters.
 */
@Component({
  selector: 'notes-search',
  imports: [
    TranslocoDirective,
    AutofocusDirective,
    ApiErrorBox,
    Icon,
    SkeletonDirective,
    NoteRow,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'notesApp'">
      <div
        class="bg-card focus-within:border-primary flex items-center gap-3 rounded-xl border px-4 shadow-sm"
      >
        <eamx-icon class="text-on-muted">search</eamx-icon>
        <input
          #input
          class="h-14 grow bg-transparent text-lg outline-none"
          eamxAutofocus
          type="search"
          [attr.aria-label]="t('search.placeholder')"
          [placeholder]="t('search.placeholder')"
          [value]="query()"
          (input)="setQuery($any($event.target).value)"
          (keydown.arrowdown)="focusResults($event)"
        />
      </div>

      <div class="flex flex-wrap items-center gap-2 py-4 text-sm">
        <button
          class="notes-chip"
          type="button"
          [class.notes-chip-active]="!type()"
          (click)="type.set(null)"
        >
          {{ t('search.all-types') }}
        </button>
        @for (option of types; track option) {
          <button
            class="notes-chip"
            type="button"
            [class.notes-chip-active]="type() === option"
            (click)="type.set(type() === option ? null : option)"
          >
            <eamx-icon size="xs">{{ icon(option) }}</eamx-icon>
            {{ t(typeKey(option)) }}
          </button>
        }
        <select
          class="bg-background rounded-md border px-2 py-1"
          [attr.aria-label]="t('search.notebook')"
          [value]="notebookId() ?? ''"
          (change)="notebookId.set($any($event.target).value || null)"
        >
          <option value="">{{ t('search.any-notebook') }}</option>
          @for (notebook of notebookOptions(); track notebook.id) {
            <option [value]="notebook.id">{{ notebook.label }}</option>
          }
        </select>
        <select
          class="bg-background rounded-md border px-2 py-1"
          [attr.aria-label]="t('search.tag')"
          [value]="tag() ?? ''"
          (change)="tag.set($any($event.target).value || null)"
        >
          <option value="">{{ t('search.any-tag') }}</option>
          @for (option of tags(); track option.name) {
            <option [value]="option.name">#{{ option.name }}</option>
          }
        </select>
        <label class="flex items-center gap-1.5">
          <input
            type="checkbox"
            [checked]="status() === 'ARCHIVED'"
            (change)="
              status.set($any($event.target).checked ? 'ARCHIVED' : 'ACTIVE')
            "
          />
          {{ t('search.archived') }}
        </label>
        <label class="flex items-center gap-1.5">
          <input
            type="checkbox"
            [checked]="!standalone()"
            (change)="standalone.set(!$any($event.target).checked)"
          />
          {{ t('search.records') }}
        </label>
      </div>

      @if (results.isError()) {
        <eamx-api-error-box [query]="results" />
      }

      @if (active()) {
        @if (results.isPending()) {
          <div
            *eamxSkeleton="true; repeat: 5; height: '64px'; className: 'mb-2'"
          ></div>
        } @else {
          <p class="eamx-text-muted-xs px-3 pb-2">
            {{ t('search.count', { count: notes().length }) }}
          </p>
          <div class="flex flex-col" data-search-results>
            @for (note of notes(); track note.id) {
              <note-row
                [note]="note"
                [notebooks]="notebooks.byId()"
                [terms]="terms()"
              />
            } @empty {
              <p class="eamx-text-muted-sm p-6 text-center">
                {{ t('search.none') }}
              </p>
            }
          </div>
        }
      } @else {
        <p class="eamx-text-muted-sm p-6 text-center">{{ t('search.hint') }}</p>
      }
    </ng-container>
  `,
  styles: `
    .notes-chip {
      display: inline-flex;
      align-items: center;
      gap: 0.25rem;
      padding: 0.2rem 0.65rem;
      border: 1px solid var(--eamx-border);
      border-radius: 999px;
    }
    .notes-chip-active {
      border-color: var(--eamx-primary);
      background: var(--eamx-primary-subtle);
    }
  `,
  host: {
    class: 'mx-auto block w-full max-w-4xl px-4 py-8 md:px-8',
    '(keydown)': 'onKeydown($event)',
  },
})
export class NotesSearch {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly repository = inject(NotesWorkspaceRepository);
  protected readonly notebooks = injectNotebooks();

  protected readonly types = NOTE_TYPES;
  protected readonly query = signal(
    this.route.snapshot.queryParamMap.get('q') ?? ''
  );
  protected readonly type = signal<NoteType | null>(null);
  protected readonly notebookId = signal<string | null>(null);
  protected readonly tag = signal<string | null>(null);
  protected readonly status = signal<NoteStatus>('ACTIVE');
  protected readonly standalone = signal(true);

  private readonly debounced = toSignal(
    toObservable(this.query).pipe(debounceTime(150), distinctUntilChanged()),
    { initialValue: this.query() }
  );
  protected readonly terms = computed(() => searchTerms(this.debounced()));
  protected readonly active = computed(
    () =>
      this.terms().length > 0 ||
      !!this.type() ||
      !!this.notebookId() ||
      !!this.tag() ||
      this.status() !== 'ACTIVE'
  );

  private readonly tagsQuery = injectQuery(() => this.repository.tags());
  protected readonly tags = computed(() => this.tagsQuery.data()?.data ?? []);
  protected readonly notebookOptions = computed(() => {
    const byId = this.notebooks.byId();
    return this.notebooks
      .list()
      .map(n => ({ id: n.id, label: notebookPath(n, byId) }))
      .sort((a, b) => a.label.localeCompare(b.label));
  });

  protected readonly results = injectQuery(() => ({
    ...this.repository.summaries({
      search: this.debounced().trim() || undefined,
      type: this.type() ?? undefined,
      notebookId: this.notebookId() ?? undefined,
      tag: this.tag() ?? undefined,
      status: this.status(),
      standalone: this.standalone(),
      $top: 200,
    }),
    enabled: this.active(),
  }));
  protected readonly notes = computed(() => this.results.data()?.data ?? []);

  protected icon(type: NoteType) {
    return typeIcon(type);
  }

  protected typeKey(type: NoteType) {
    return typeKey(type);
  }

  protected setQuery(value: string) {
    this.query.set(value);
    this.router.navigate([], {
      queryParams: { q: value || null },
      replaceUrl: true,
    });
  }

  protected focusResults(event: Event) {
    event.preventDefault();
    document.querySelector<HTMLElement>('[data-search-results] a')?.focus();
  }

  /** Arrow keys move between results; `/` returns to the search field. */
  protected onKeydown(event: KeyboardEvent) {
    const target = event.target as HTMLElement;
    if (!target.closest('[data-search-results]')) {
      return;
    }
    const links = Array.from(
      document.querySelectorAll<HTMLElement>('[data-search-results] a')
    );
    const index = links.indexOf(target.closest('a') as HTMLElement);
    if (event.key === 'ArrowDown') {
      links[Math.min(links.length - 1, index + 1)]?.focus();
    } else if (event.key === 'ArrowUp') {
      if (index <= 0) {
        document
          .querySelector<HTMLInputElement>('input[type="search"]')
          ?.focus();
      } else {
        links[index - 1]?.focus();
      }
    } else if (event.key === '/' && !isTypingInForm(event)) {
      document.querySelector<HTMLInputElement>('input[type="search"]')?.focus();
    } else {
      return;
    }
    event.preventDefault();
  }
}
