import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from '@vuestra/components/button';
import { Icon } from '@vuestra/components/icon';
import { KbdComponent } from '@vuestra/components/kbd';
import { SkeletonDirective } from '@vuestra/components/skeleton';
import { injectQuery } from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { NoteType } from '@vuestra/notes/api';
import { NotesWorkspaceRepository } from '@vuestra/notes/data-access';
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
          size="icon"
          variant="none"
          vxButton
          [attr.aria-label]="t('sidebar.expand')"
          (click)="actions.sidebarOpen.set(true)"
        >
          <vx-icon size="s">left_panel_open</vx-icon>
        </button>
      }

      <capture-box />

      <div class="flex flex-wrap gap-2 pt-4">
        @for (option of create; track option.type) {
          <button
            size="sm"
            variant="outline"
            vxButton
            (click)="actions.create(option.type)"
          >
            <vx-icon size="s">{{ icon(option.type) }}</vx-icon>
            {{ t(option.key) }}
            @if (option.shortcut) {
              <vx-kbd size="xs">{{ option.shortcut }}</vx-kbd>
            }
          </button>
        }
        <button
          size="sm"
          variant="outline"
          vxButton
          (click)="actions.openImport()"
        >
          <vx-icon size="s">upload_file</vx-icon>
          {{ t('type.import') }}
        </button>
      </div>

      @if (recentQuery.isPending()) {
        <div class="grid grid-cols-2 gap-3 pt-10 md:grid-cols-4">
          <div *vxSkeleton="true; repeat: 4; height: '120px'"></div>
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
                class="text-muted-foreground flex flex-col items-start gap-2 rounded-xl border border-dashed p-6 text-sm"
              >
                <span class="text-foreground font-medium">{{
                  t('home.welcome')
                }}</span>
                <span>{{ t('home.welcome-text') }}</span>
                <button
                  class="mt-2"
                  size="sm"
                  vxButton
                  (click)="actions.openShortcuts()"
                >
                  <vx-icon size="s">keyboard</vx-icon>
                  {{ t('shortcuts.title') }}
                </button>
              </div>
            }
          }
        </section>

        <section>
          <h2 class="notes-home-heading">
            <vx-icon size="xs">timer</vx-icon>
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
            <p class="text-muted-foreground px-3 text-sm">
              {{ t('home.scratch-empty') }}
            </p>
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
      color: var(--muted-foreground);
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
