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
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { Button } from '@vuestra/components/button';
import { EmptyState } from '@vuestra/components/empty-state';
import { isTypingInForm } from '@vuestra/components/hotkeys';
import { Icon } from '@vuestra/components/icon';
import { ApiErrorBox } from '@vuestra/components/notification';
import {
  Select,
  SelectLabelDef,
  SelectOptionDef,
} from '@vuestra/components/select';
import { SkeletonDirective } from '@vuestra/components/skeleton';
import { injectQuery } from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { NoteType } from '@vuestra/notes/api';
import { NotesWorkspaceRepository } from '@vuestra/notes/data-access';
import { NoteActionsMenu } from '../actions/note-actions-menu';
import { injectNotebooks, notebookPath } from '../state/inject-notebooks';
import { NotesActions } from '../state/notes-actions';
import {
  filterFor,
  ListView,
  loadSort,
  saveSort,
  SORT_OPTIONS,
  SortKey,
  SORTS,
  VIEW_ICONS,
} from './list-views';
import { NoteRow } from './note-row';

@Component({
  selector: 'notes-list-page',
  imports: [
    TranslocoDirective,
    ApiErrorBox,
    Button,
    EmptyState,
    Icon,
    Select,
    SelectLabelDef,
    SelectOptionDef,
    SkeletonDirective,
    NoteActionsMenu,
    NoteRow,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'notesApp'">
      <header class="flex flex-wrap items-center gap-3 pb-4">
        @if (!actions.sidebarOpen()) {
          <button
            size="icon"
            variant="none"
            vxButton
            [attr.aria-label]="t('sidebar.expand')"
            (click)="actions.sidebarOpen.set(true)"
          >
            <vx-icon size="s">left_panel_open</vx-icon>
          </button>
        }
        @if (notebook(); as notebook) {
          <span
            class="size-3 rounded-full"
            [style.background]="notebook.color"
          ></span>
        } @else {
          <vx-icon class="text-muted-foreground">{{ icon() }}</vx-icon>
        }
        <h1 class="text-lg font-semibold">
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
        <span class="text-muted-foreground text-sm">{{ notes().length }}</span>

        <span class="grow"></span>

        <vx-select
          bindValue="value"
          class="w-48"
          [ariaLabel]="t('list.sort')"
          [clearable]="false"
          [items]="sortOptions"
          [searchable]="false"
          [value]="sort()"
          (valueChange)="setSort($event ?? 'updated')"
        >
          <ng-template let-option vxSelectLabel>
            {{ t('list.sort') }}: {{ t(option.key) }}
          </ng-template>
          <ng-template let-option vxSelectOption>
            {{ t(option.key) }}
          </ng-template>
        </vx-select>
        @if (canCreate()) {
          <button size="sm" vxButton (click)="create('PAGE')">
            <vx-icon size="s">add</vx-icon>
            {{ t('list.new') }}
          </button>
        }
      </header>

      @if (hint(); as hint) {
        <p class="text-muted-foreground pb-3 text-sm">{{ t(hint) }}</p>
      }

      @if (query.isError()) {
        <vx-api-error-box [query]="query" />
      }
      @if (query.isPending()) {
        <div
          *vxSkeleton="true; repeat: 6; height: '56px'; className: 'mb-2'"
        ></div>
      }

      <div class="flex flex-col" role="list">
        @for (note of notes(); track note.id) {
          <div class="flex items-start" role="listitem">
            <note-row
              class="min-w-0 grow"
              [note]="note"
              [notebooks]="notebooks.byId()"
            />
            <note-actions-menu class="shrink-0 pt-1.5" [note]="note" />
          </div>
        } @empty {
          @if (query.isSuccess()) {
            <vx-empty-state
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
  protected readonly sortOptions = SORT_OPTIONS;

  protected readonly query = injectQuery(() =>
    this.repository.summaries({
      ...filterFor(this.view(), this.notebookId(), this.tag()),
      $sort: SORTS[this.sort()],
    })
  );
  protected readonly notes = computed(() => this.query.data()?.data ?? []);

  private readonly rows = viewChildren(NoteRow);
  private readonly keyManager = new ActiveDescendantKeyManager(
    this.rows,
    inject(Injector)
  );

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
    this.keyManager.change
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.keyManager.activeItem?.scrollIntoView());
    // new results start without an active row
    effect(() => {
      this.notes();
      untracked(() => this.keyManager.setActiveItem(-1));
    });
  }

  protected setSort(sort: SortKey) {
    this.sort.set(sort);
    saveSort(sort);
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
    const note = this.keyManager.activeItem?.note();
    if (event.key === 'j') {
      this.keyManager.setNextItemActive();
    } else if (event.key === 'k') {
      this.keyManager.setPreviousItemActive();
    } else if (event.key === 'Enter' && note) {
      this.router.navigate(['/notes/n', note.id]);
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      this.keyManager.onKeydown(event);
      return;
    } else {
      return;
    }
    event.preventDefault();
  }
}
