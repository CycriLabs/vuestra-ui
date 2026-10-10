import { Component, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { Button } from '@eam-js/components/button';
import { EmptyState } from '@eam-js/components/empty-state';
import { isTypingInForm } from '@eam-js/components/hotkeys';
import { Icon } from '@eam-js/components/icon';
import { ApiErrorBox } from '@eam-js/components/notification';
import { SkeletonDirective } from '@eam-js/components/skeleton';
import { injectQuery } from '@eam-js/core/http';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { NotesFilterDto, NoteType } from '@eam-js/notes/api';
import { NotesWorkspaceRepository } from '@eam-js/notes/data-access';
import { NoteActionsMenu } from '../actions/note-actions-menu';
import { injectNotebooks, notebookPath } from '../state/inject-notebooks';
import { NotesActions } from '../state/notes-actions';
import { NoteRow } from './note-row';

export type ListView =
  | 'all'
  | 'inbox'
  | 'pinned'
  | 'scratch'
  | 'archive'
  | 'trash'
  | 'notebook'
  | 'tag';

type SortKey = 'updated' | 'created' | 'name';

const SORTS: Record<SortKey, NotesFilterDto['$sort']> = {
  updated: ['updated,desc'],
  created: ['created,desc'],
  name: ['name,asc'],
};
const SORT_KEY = 'eam-notes.sort';

const VIEW_ICONS: Record<ListView, string> = {
  all: 'notes',
  inbox: 'inbox',
  pinned: 'keep',
  scratch: 'timer',
  archive: 'archive',
  trash: 'delete',
  notebook: 'book_2',
  tag: 'tag',
};

function filterFor(
  view: ListView,
  notebookId: string,
  tag: string
): NotesFilterDto {
  switch (view) {
    case 'inbox':
      return { inbox: true, scratch: false };
    case 'pinned':
      return { pinned: true };
    case 'scratch':
      return { scratch: true };
    case 'archive':
      return { status: 'ARCHIVED' };
    case 'trash':
      return { status: 'DELETED' };
    case 'notebook':
      return { notebookId };
    case 'tag':
      return { tag };
    default:
      return {};
  }
}

@Component({
  selector: 'notes-list-page',
  imports: [
    TranslocoDirective,
    ApiErrorBox,
    Button,
    EmptyState,
    Icon,
    SkeletonDirective,
    NoteActionsMenu,
    NoteRow,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'notesApp'">
      <header class="flex flex-wrap items-center gap-3 pb-4">
        @if (!actions.sidebarOpen()) {
          <button
            eamxButton
            size="icon"
            variant="none"
            [attr.aria-label]="t('sidebar.expand')"
            (click)="actions.sidebarOpen.set(true)"
          >
            <eamx-icon size="s">left_panel_open</eamx-icon>
          </button>
        }
        @if (notebook(); as notebook) {
          <span
            class="size-3 rounded-full"
            [style.background]="notebook.color"
          ></span>
        } @else {
          <eamx-icon class="text-on-muted">{{ icon() }}</eamx-icon>
        }
        <h1 class="eamx-text-lg font-semibold">
          @switch (view()) {
            @case ('notebook') {
              {{ notebookTitle() }}
            }
            @case ('tag') {
              #{{ tag() }}
            }
            @default {
              {{ t('views.' + view()) }}
            }
          }
        </h1>
        <span class="eamx-text-muted-sm">{{ notes().length }}</span>

        <span class="grow"></span>

        <label class="eamx-text-muted-sm flex items-center gap-1">
          {{ t('list.sort') }}
          <select
            class="bg-background rounded-md border px-2 py-1 text-sm"
            [value]="sort()"
            (change)="setSort($any($event.target).value)"
          >
            <option value="updated">{{ t('list.sort-updated') }}</option>
            <option value="created">{{ t('list.sort-created') }}</option>
            <option value="name">{{ t('list.sort-name') }}</option>
          </select>
        </label>
        @if (canCreate()) {
          <button eamxButton size="sm" (click)="create('PAGE')">
            <eamx-icon size="s">add</eamx-icon>
            {{ t('list.new') }}
          </button>
        }
      </header>

      @if (hint(); as hint) {
        <p class="eamx-text-muted-sm pb-3">{{ t(hint) }}</p>
      }

      @if (query.isError()) {
        <eamx-api-error-box [query]="query" />
      }
      @if (query.isPending()) {
        <div
          *eamxSkeleton="true; repeat: 6; height: '56px'; className: 'mb-2'"
        ></div>
      }

      <div class="flex flex-col" role="list">
        @for (note of notes(); track note.id) {
          <div class="group relative" role="listitem">
            <note-row
              [active]="$index === active()"
              [note]="note"
              [notebooks]="notebooks.byId()"
            />
            <note-actions-menu
              class="absolute top-2 right-12 hidden group-focus-within:block group-hover:block"
              [note]="note"
            />
          </div>
        } @empty {
          @if (query.isSuccess()) {
            <eamx-empty-state
              size="small"
              [icon]="icon()"
              [text]="t('list.empty-' + emptyKey())"
              [title]="t('list.empty')"
            />
          }
        }
      </div>
    </ng-container>
  `,
  host: {
    class: 'mx-auto block w-full max-w-4xl px-4 py-6 md:px-8',
    '(document:keydown)': 'onKeydown($event)',
  },
})
export class NotesListPage {
  protected readonly actions = inject(NotesActions);
  private readonly repository = inject(NotesWorkspaceRepository);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  protected readonly notebooks = injectNotebooks();

  private readonly data = toSignal(this.route.data, {
    initialValue: this.route.snapshot.data,
  });
  private readonly params = toSignal(this.route.paramMap, {
    initialValue: this.route.snapshot.paramMap,
  });

  protected readonly view = computed(() => this.data()['view'] as ListView);
  protected readonly tag = computed(() => this.params().get('tag') ?? '');
  private readonly notebookId = computed(
    () => this.params().get('notebookId') ?? ''
  );
  protected readonly notebook = computed(() =>
    this.view() === 'notebook'
      ? this.notebooks.byId().get(this.notebookId())
      : undefined
  );
  protected readonly notebookTitle = computed(() => {
    const notebook = this.notebook();
    return notebook ? notebookPath(notebook, this.notebooks.byId()) : '';
  });
  protected readonly icon = computed(() => VIEW_ICONS[this.view()]);

  protected readonly sort = signal<SortKey>(loadSort());
  protected readonly active = signal(-1);

  protected readonly query = injectQuery(() =>
    this.repository.summaries({
      ...filterFor(this.view(), this.notebookId(), this.tag()),
      $sort: SORTS[this.sort()],
    })
  );
  protected readonly notes = computed(() => this.query.data()?.data ?? []);

  protected readonly canCreate = computed(
    () => !['archive', 'trash'].includes(this.view())
  );
  protected readonly emptyKey = computed(() =>
    ['inbox', 'pinned', 'scratch', 'archive', 'trash'].includes(this.view())
      ? this.view()
      : 'default'
  );
  protected readonly hint = computed(() => {
    switch (this.view()) {
      case 'scratch':
        return 'list.hint-scratch';
      case 'trash':
        return 'list.hint-trash';
      case 'inbox':
        return 'list.hint-inbox';
      default:
        return null;
    }
  });

  constructor() {
    effect(onCleanup => {
      this.actions.currentNotebookId.set(
        this.view() === 'notebook' ? this.notebookId() : null
      );
      onCleanup(() => this.actions.currentNotebookId.set(null));
    });
    effect(() => {
      this.notes();
      this.active.set(-1);
    });
  }

  protected setSort(sort: SortKey) {
    this.sort.set(sort);
    try {
      localStorage.setItem(SORT_KEY, sort);
    } catch {
      // optional
    }
  }

  protected create(type: NoteType) {
    if (this.view() === 'scratch') {
      this.actions.createScratch();
    } else {
      this.actions.create(type, {
        tags: this.view() === 'tag' ? [this.tag()] : [],
        notebookId: this.view() === 'notebook' ? this.notebookId() : null,
      });
    }
  }

  protected onKeydown(event: KeyboardEvent) {
    if (
      isTypingInForm(event) ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey
    ) {
      return;
    }
    const count = this.notes().length;
    if (event.key === 'ArrowDown' || event.key === 'j') {
      this.active.update(i => Math.min(count - 1, i + 1));
    } else if (event.key === 'ArrowUp' || event.key === 'k') {
      this.active.update(i => Math.max(0, i - 1));
    } else if (event.key === 'Enter' && this.active() >= 0) {
      const note = this.notes()[this.active()];
      this.router.navigate(['/notes/n', note.id]);
    } else {
      return;
    }
    event.preventDefault();
  }
}

function loadSort(): SortKey {
  try {
    const value = localStorage.getItem(SORT_KEY);
    return value === 'created' || value === 'name' ? value : 'updated';
  } catch {
    return 'updated';
  }
}
