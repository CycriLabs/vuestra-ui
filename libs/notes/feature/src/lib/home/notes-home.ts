import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from '@eam-js/components/button';
import { Icon } from '@eam-js/components/icon';
import { KbdComponent } from '@eam-js/components/kbd';
import { SkeletonDirective } from '@eam-js/components/skeleton';
import { injectQuery } from '@eam-js/core/http';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { NoteType } from '@eam-js/notes/api';
import { NotesWorkspaceRepository } from '@eam-js/notes/data-access';
import { CaptureBox } from '../capture/capture-box';
import { NoteRow } from '../list/note-row';
import { typeIcon } from '../model/note-meta';
import { injectNotebooks } from '../state/inject-notebooks';
import { NotesActions } from '../state/notes-actions';
import { NoteCardTile } from './note-card-tile';

const CREATE: { type: NoteType; key: string; shortcut: string }[] = [
  { type: 'PAGE', key: 'type.page', shortcut: 'N' },
  { type: 'CANVAS', key: 'type.canvas', shortcut: '' },
  { type: 'RESEARCH', key: 'type.research', shortcut: '' },
];

/**
 * Starting point: capture something, continue where you left off, or find
 * what's pinned and what's about to expire.
 */
@Component({
  selector: 'notes-home',
  imports: [
    RouterLink,
    TranslocoDirective,
    Button,
    Icon,
    KbdComponent,
    SkeletonDirective,
    CaptureBox,
    NoteCardTile,
    NoteRow,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'notesApp'">
      @if (!actions.sidebarOpen()) {
        <button
          class="mb-4"
          eamxButton
          size="icon"
          variant="none"
          [attr.aria-label]="t('sidebar.expand')"
          (click)="actions.sidebarOpen.set(true)"
        >
          <eamx-icon size="s">left_panel_open</eamx-icon>
        </button>
      }

      <capture-box />

      <div class="flex flex-wrap gap-2 pt-4">
        @for (option of create; track option.type) {
          <button
            eamxButton
            size="sm"
            variant="outline"
            (click)="actions.create(option.type)"
          >
            <eamx-icon size="s">{{ icon(option.type) }}</eamx-icon>
            {{ t(option.key) }}
            @if (option.shortcut) {
              <eamx-kbd size="xs">{{ option.shortcut }}</eamx-kbd>
            }
          </button>
        }
        <button
          eamxButton
          size="sm"
          variant="outline"
          (click)="actions.openImport()"
        >
          <eamx-icon size="s">upload_file</eamx-icon>
          {{ t('type.import') }}
        </button>
      </div>

      @if (recentQuery.isPending()) {
        <div class="grid grid-cols-2 gap-3 pt-10 md:grid-cols-4">
          <div *eamxSkeleton="true; repeat: 4; height: '120px'"></div>
        </div>
      }

      @if (recent().length) {
        <section class="pt-10">
          <h2 class="notes-home-heading">{{ t('home.continue') }}</h2>
          <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            @for (note of recent(); track note.id) {
              <note-card-tile [note]="note" [notebooks]="notebooks.byId()" />
            }
          </div>
        </section>
      }

      @if (pinned().length) {
        <section class="pt-10">
          <h2 class="notes-home-heading">
            {{ t('views.pinned') }}
            <a
              class="text-primary text-xs normal-case"
              routerLink="/notes/pinned"
            >
              {{ t('home.show-all') }}
            </a>
          </h2>
          <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            @for (note of pinned(); track note.id) {
              <note-card-tile [note]="note" [notebooks]="notebooks.byId()" />
            }
          </div>
        </section>
      }

      <div class="grid grid-cols-1 gap-10 pt-10 lg:grid-cols-[3fr_2fr]">
        <section>
          <h2 class="notes-home-heading">
            {{ t('home.edited') }}
            <a class="text-primary text-xs normal-case" routerLink="/notes/all">
              {{ t('home.show-all') }}
            </a>
          </h2>
          @for (note of edited(); track note.id) {
            <note-row [note]="note" [notebooks]="notebooks.byId()" />
          } @empty {
            @if (editedQuery.isSuccess()) {
              <div
                class="text-on-muted flex flex-col items-start gap-2 rounded-xl border border-dashed p-6 text-sm"
              >
                <span class="text-foreground font-medium">{{
                  t('home.welcome')
                }}</span>
                <span>{{ t('home.welcome-text') }}</span>
                <button
                  class="mt-2"
                  eamxButton
                  size="sm"
                  (click)="actions.openShortcuts()"
                >
                  <eamx-icon size="s">keyboard</eamx-icon>
                  {{ t('shortcuts.title') }}
                </button>
              </div>
            }
          }
        </section>

        <section>
          <h2 class="notes-home-heading">
            <eamx-icon size="xs">timer</eamx-icon>
            {{ t('views.scratch') }}
            <a
              class="text-primary text-xs normal-case"
              routerLink="/notes/scratch"
            >
              {{ t('home.show-all') }}
            </a>
          </h2>
          @for (note of scratch(); track note.id) {
            <note-row [compact]="true" [note]="note" />
          } @empty {
            <p class="eamx-text-muted-sm px-3">{{ t('home.scratch-empty') }}</p>
          }
        </section>
      </div>
    </ng-container>
  `,
  styles: `
    .notes-home-heading {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding-bottom: 0.75rem;
      color: var(--eamx-on-muted);
      font-size: 0.75rem;
      font-weight: 500;
      letter-spacing: 0.05em;
      text-transform: uppercase;
    }
  `,
  host: { class: 'mx-auto block w-full max-w-6xl px-4 py-8 md:px-10' },
})
export class NotesHome {
  protected readonly actions = inject(NotesActions);
  private readonly repository = inject(NotesWorkspaceRepository);
  protected readonly notebooks = injectNotebooks();
  protected readonly create = CREATE;

  protected readonly recentQuery = injectQuery(() => this.repository.recent());
  private readonly pinnedQuery = injectQuery(() =>
    this.repository.summaries({ pinned: true })
  );
  private readonly scratchQuery = injectQuery(() =>
    this.repository.summaries({ scratch: true, $sort: ['updated,desc'] })
  );
  protected readonly editedQuery = injectQuery(() =>
    this.repository.summaries({ $top: 12, $sort: ['updated,desc'] })
  );

  protected readonly recent = computed(
    () => this.recentQuery.data()?.data.slice(0, 8) ?? []
  );
  protected readonly pinned = computed(
    () => this.pinnedQuery.data()?.data.slice(0, 8) ?? []
  );
  protected readonly scratch = computed(
    () => this.scratchQuery.data()?.data.slice(0, 8) ?? []
  );
  protected readonly edited = computed(
    () => this.editedQuery.data()?.data.slice(0, 10) ?? []
  );

  protected icon(type: NoteType) {
    return typeIcon(type);
  }
}
