import { ActiveDescendantKeyManager } from '@angular/cdk/a11y';
import {
  Component,
  computed,
  effect,
  inject,
  Injector,
  signal,
  untracked,
  viewChildren,
} from '@angular/core';
import {
  takeUntilDestroyed,
  toObservable,
  toSignal,
} from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { AutofocusDirective } from '@vuestra/components/autofocus';
import { Icon } from '@vuestra/components/icon';
import { ApiErrorBox } from '@vuestra/components/notification';
import { SkeletonDirective } from '@vuestra/components/skeleton';
import { injectQuery } from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { NoteStatus, NoteType } from '@vuestra/notes/api';
import { NotesWorkspaceRepository } from '@vuestra/notes/data-access';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { NoteRow } from '../list/note-row';
import { searchTerms } from '../model/highlight';
import { injectNotebooks } from '../state/inject-notebooks';
import { NotesSearchFilters } from './notes-search-filters';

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
    NotesSearchFilters,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'notesApp'">
      <div
        class="bg-card focus-within:border-primary flex items-center gap-3 rounded-xl border px-4 shadow-sm"
      >
        <vx-icon class="text-muted-foreground">search</vx-icon>
        <input
          aria-controls="notes-search-results"
          class="h-14 grow bg-transparent text-lg outline-none"
          type="search"
          vxAutofocus
          [attr.aria-activedescendant]="activeId()"
          [attr.aria-label]="t('search.placeholder')"
          [placeholder]="t('search.placeholder')"
          [value]="query()"
          (input)="setQuery($any($event.target).value)"
          (keydown)="onKeydown($event)"
        />
      </div>

      <notes-search-filters
        class="py-4"
        [(notebookId)]="notebookId"
        [(standalone)]="standalone"
        [(status)]="status"
        [(tag)]="tag"
        [(type)]="type"
      />

      @if (results.isError()) {
        <vx-api-error-box [query]="results" />
      }

      @if (active()) {
        @if (results.isPending()) {
          <div
            *vxSkeleton="true; repeat: 5; height: '64px'; className: 'mb-2'"
          ></div>
        } @else {
          <p class="text-muted-foreground px-3 pb-2 text-xs">
            {{ t('search.count', { count: notes().length }) }}
          </p>
          <div class="flex flex-col" id="notes-search-results">
            @for (note of notes(); track note.id) {
              <note-row
                [id]="'notes-search-' + note.id"
                [note]="note"
                [notebooks]="notebooks.byId()"
                [terms]="terms()"
              />
            } @empty {
              <p class="text-muted-foreground p-6 text-center text-sm">
                {{ t('search.none') }}
              </p>
            }
          </div>
        }
      } @else {
        <p class="text-muted-foreground p-6 text-center text-sm">
          {{ t('search.hint') }}
        </p>
      }
    </ng-container>
  `,
  host: {
    class: 'mx-auto block w-full max-w-4xl px-4 py-8 md:px-8',
  },
})
export class NotesSearch {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly repository = inject(NotesWorkspaceRepository);
  protected readonly notebooks = injectNotebooks();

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

  private readonly rows = viewChildren(NoteRow);
  private readonly keyManager = new ActiveDescendantKeyManager(
    this.rows,
    inject(Injector)
  );
  protected readonly activeId = signal<string | null>(null);

  constructor() {
    this.keyManager.change.pipe(takeUntilDestroyed()).subscribe(() => {
      const row = this.keyManager.activeItem;
      this.activeId.set(row ? row.id() : null);
      row?.scrollIntoView();
    });
    // new results start without an active row
    effect(() => {
      this.notes();
      untracked(() => {
        this.keyManager.setActiveItem(-1);
        this.activeId.set(null);
      });
    });
  }

  protected setQuery(value: string) {
    this.query.set(value);
    this.router.navigate([], {
      queryParams: { q: value || null },
      replaceUrl: true,
    });
  }

  /** Arrow keys move through the results, Enter opens the active one. */
  protected onKeydown(event: KeyboardEvent) {
    if (event.key === 'Enter') {
      const note = this.keyManager.activeItem?.note();
      if (note) {
        event.preventDefault();
        this.router.navigate(['/notes/n', note.id]);
      }
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      this.keyManager.onKeydown(event);
    }
  }
}
