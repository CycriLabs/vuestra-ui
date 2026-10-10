import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Button } from '@eam-js/components/button';
import { Icon } from '@eam-js/components/icon';
import { KbdComponent } from '@eam-js/components/kbd';
import { MenuImports } from '@eam-js/components/menu';
import { Tag } from '@eam-js/components/tag';
import { Tooltip } from '@eam-js/components/tooltip';
import { injectQuery } from '@eam-js/core/http';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { NoteType } from '@eam-js/notes/api';
import { NotesWorkspaceRepository } from '@eam-js/notes/data-access';
import { displayName } from '../model/display-name';
import { typeIcon } from '../model/note-meta';
import { NotesActions } from '../state/notes-actions';
import { NAV_STYLES } from './nav-styles';
import { NotebookTree } from './notebook-tree';

const VIEWS = [
  { link: '/notes', icon: 'home', key: 'views.home', exact: true },
  { link: '/notes/search', icon: 'search', key: 'search.title', exact: false },
  { link: '/notes/inbox', icon: 'inbox', key: 'views.inbox', exact: false },
  { link: '/notes/scratch', icon: 'timer', key: 'views.scratch', exact: false },
  { link: '/notes/all', icon: 'notes', key: 'views.all', exact: false },
];

const NEW_TYPES: { type: NoteType; key: string; hint: string }[] = [
  { type: 'PAGE', key: 'type.page', hint: 'type.page-hint' },
  { type: 'CANVAS', key: 'type.canvas', hint: 'type.canvas-hint' },
  { type: 'RESEARCH', key: 'type.research', hint: 'type.research-hint' },
];

@Component({
  selector: 'notes-sidebar',
  imports: [
    RouterLink,
    RouterLinkActive,
    TranslocoDirective,
    Button,
    Icon,
    KbdComponent,
    MenuImports,
    Tag,
    Tooltip,
    NotebookTree,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'notesApp'">
      <div class="flex items-center gap-1 px-3 pt-3 pb-2">
        <span class="grow"></span>
        <button
          eamxButton
          size="icon"
          variant="none"
          [attr.aria-label]="t('sidebar.collapse')"
          [eamxTooltip]="t('sidebar.collapse') + ' (Ctrl+\\\\)'"
          (click)="actions.sidebarOpen.set(false)"
        >
          <eamx-icon size="s">left_panel_close</eamx-icon>
        </button>
      </div>

      <div class="flex gap-2 px-3 pb-3">
        <button class="grow" eamxButton size="sm" [eamxMenuTrigger]="newMenu">
          <eamx-icon size="s">add</eamx-icon>
          {{ t('sidebar.new') }}
        </button>
        <button
          eamxButton
          size="sm"
          variant="outline"
          [eamxTooltip]="t('capture.title') + ' (C)'"
          (click)="actions.openCapture()"
        >
          <eamx-icon size="s">bolt</eamx-icon>
          {{ t('sidebar.capture') }}
        </button>
        <eamx-menu #newMenu="ngMenu">
          <ng-template ngMenuContent>
            @for (option of newTypes; track option.type) {
              <button
                eamxMenuItem
                [value]="option.type"
                (click)="actions.create(option.type)"
              >
                <eamx-icon size="s">{{ icon(option.type) }}</eamx-icon>
                <span class="flex flex-col">
                  <span>{{ t(option.key) }}</span>
                  <span class="eamx-text-muted-xs">{{ t(option.hint) }}</span>
                </span>
              </button>
            }
            <button
              eamxMenuItem
              value="scratch"
              (click)="actions.createScratch()"
            >
              <eamx-icon size="s">timer</eamx-icon>
              <span class="flex flex-col">
                <span>{{ t('type.scratch') }}</span>
                <span class="eamx-text-muted-xs">{{
                  t('type.scratch-hint')
                }}</span>
              </span>
            </button>
            <eamx-menu-separator />
            <button eamxMenuItem value="import" (click)="actions.openImport()">
              <eamx-icon size="s">upload_file</eamx-icon>
              <span class="flex flex-col">
                <span>{{ t('type.import') }}</span>
                <span class="eamx-text-muted-xs">{{
                  t('type.import-hint')
                }}</span>
              </span>
            </button>
          </ng-template>
        </eamx-menu>
      </div>

      <nav class="flex min-h-0 grow flex-col gap-4 overflow-y-auto px-2 pb-4">
        <div class="flex flex-col">
          @for (item of views; track item.link) {
            <a
              class="notes-nav-link"
              routerLinkActive="notes-nav-link-active"
              [routerLink]="item.link"
              [routerLinkActiveOptions]="{ exact: item.exact }"
            >
              <eamx-icon size="s">{{ item.icon }}</eamx-icon>
              <span class="grow truncate">{{ t(item.key) }}</span>
            </a>
          }
        </div>

        @if (pinned().length) {
          <section class="flex flex-col">
            <a class="notes-nav-heading" routerLink="/notes/pinned">
              {{ t('views.pinned') }}
            </a>
            @for (note of pinned(); track note.id) {
              <a
                class="notes-nav-link"
                routerLinkActive="notes-nav-link-active"
                [routerLink]="['/notes/n', note.id]"
              >
                <eamx-icon size="s">{{ icon(note.type) }}</eamx-icon>
                <span class="grow truncate">{{
                  name(note.name) || t('untitled')
                }}</span>
              </a>
            }
          </section>
        }

        <notebook-tree />

        @if (tags().length) {
          <section class="flex flex-col">
            <span class="notes-nav-heading">{{ t('sidebar.tags') }}</span>
            <div class="flex flex-wrap gap-1 px-2">
              @for (tag of tags(); track tag.name) {
                <a
                  #tagLink="routerLinkActive"
                  eamx-tag
                  routerLinkActive
                  [routerLink]="['/notes/tag', tag.name]"
                  [selected]="tagLink.isActive"
                >
                  #{{ tag.name }}
                </a>
              }
            </div>
          </section>
        }

        <div class="mt-auto flex flex-col">
          <a
            class="notes-nav-link"
            routerLink="/notes/archive"
            routerLinkActive="notes-nav-link-active"
          >
            <eamx-icon size="s">archive</eamx-icon>
            <span class="grow">{{ t('views.archive') }}</span>
          </a>
          <a
            class="notes-nav-link"
            routerLink="/notes/trash"
            routerLinkActive="notes-nav-link-active"
          >
            <eamx-icon size="s">delete</eamx-icon>
            <span class="grow">{{ t('views.trash') }}</span>
          </a>
          <button
            class="notes-nav-link"
            type="button"
            (click)="actions.openShortcuts()"
          >
            <eamx-icon size="s">keyboard</eamx-icon>
            <span class="grow text-left">{{ t('shortcuts.title') }}</span>
            <eamx-kbd size="xs">?</eamx-kbd>
          </button>
        </div>
      </nav>
    </ng-container>
  `,
  styles: NAV_STYLES,
  host: {
    class: 'flex flex-col',
  },
})
export class NotesSidebar {
  protected readonly actions = inject(NotesActions);
  private readonly repository = inject(NotesWorkspaceRepository);

  protected readonly views = VIEWS;
  protected readonly newTypes = NEW_TYPES;

  private readonly pinnedQuery = injectQuery(() =>
    this.repository.summaries({ pinned: true })
  );
  private readonly tagsQuery = injectQuery(() => this.repository.tags());

  protected readonly pinned = computed(
    () => this.pinnedQuery.data()?.data.slice(0, 12) ?? []
  );
  protected readonly tags = computed(
    () => this.tagsQuery.data()?.data.slice(0, 24) ?? []
  );

  protected icon(type: NoteType) {
    return typeIcon(type);
  }

  protected name(name: string) {
    return displayName(name);
  }
}
