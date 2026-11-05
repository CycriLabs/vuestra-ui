import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Button } from '@vuestra/components/button';
import { Icon } from '@vuestra/components/icon';
import { Tooltip } from '@vuestra/components/tooltip';
import { injectMutation, injectQuery } from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { NotesWorkspaceRepository } from '@vuestra/notes/data-access';
import { NOTE_DRAG_TYPE } from '../model/drag';
import {
  NOTEBOOK_COLORS,
  notebookTree,
  visibleNodes,
} from '../model/notebook-tree';
import { NotesActions } from '../state/notes-actions';
import { NAV_STYLES } from './nav-styles';
import { NotebookMenu } from './notebook-menu';
import { NotebookNameInput } from './notebook-name-input';

const EXPANDED_KEY = 'vuestra-notes.expanded-notebooks';

@Component({
  selector: 'notebook-tree',
  imports: [
    RouterLink,
    RouterLinkActive,
    TranslocoDirective,
    Button,
    Icon,
    Tooltip,
    NotebookMenu,
    NotebookNameInput,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'notesApp'">
      <div class="notes-nav-heading">
        <span class="grow">{{ t('sidebar.notebooks') }}</span>
        <button
          size="icon-xs"
          variant="none"
          vxButton
          [attr.aria-label]="t('notebook.create')"
          [vxTooltip]="t('notebook.create')"
          (click)="startCreate(null)"
        >
          <vx-icon size="s">add</vx-icon>
        </button>
      </div>

      @for (node of visible(); track node.notebook.id) {
        @let notebook = node.notebook;
        @if (renaming() === notebook.id) {
          <notebook-name-input
            [depth]="node.depth"
            [value]="notebook.name"
            (cancelled)="cancelName()"
            (committed)="commitName($event)"
          />
        } @else {
          <a
            class="notes-nav-link group"
            routerLinkActive="notes-nav-link-active"
            [class.notes-drop-target]="dropTarget() === notebook.id"
            [routerLink]="['/notes/notebook', notebook.id]"
            [style.padding-left.rem]="0.5 + node.depth * 0.9"
            (dblclick)="startRename(notebook.id)"
            (dragleave)="dropTarget.set(null)"
            (dragover)="onDragOver($event, notebook.id)"
            (drop)="onDrop($event, notebook.id)"
          >
            <button
              class="flex size-4 items-center justify-center"
              type="button"
              [attr.aria-label]="t('notebook.toggle')"
              [class.invisible]="!node.hasChildren"
              (click)="toggle($event, notebook.id)"
            >
              <vx-icon size="xs">{{
                isExpanded(notebook.id) ? 'expand_more' : 'chevron_right'
              }}</vx-icon>
            </button>
            <span
              class="size-2.5 shrink-0 rounded-full"
              [style.background]="notebook.color || colors[0]"
            ></span>
            <span class="grow truncate">{{ notebook.name }}</span>
            <span class="text-muted-foreground text-xs group-hover:hidden">{{
              notebook.noteCount || ''
            }}</span>
            <notebook-menu
              class="hidden group-hover:flex"
              [notebook]="notebook"
              (createSub)="startCreate(notebook.id)"
              (rename)="startRename(notebook.id)"
            />
          </a>
        }
        @if (creatingIn() === notebook.id && isExpanded(notebook.id)) {
          <notebook-name-input
            [depth]="node.depth + 1"
            (cancelled)="cancelName()"
            (committed)="commitName($event)"
          />
        }
      }

      @if (creatingIn() === root) {
        <notebook-name-input
          (cancelled)="cancelName()"
          (committed)="commitName($event)"
        />
      } @else if (nodes().length === 0) {
        <button
          class="notes-nav-link text-muted-foreground"
          type="button"
          (click)="startCreate(null)"
        >
          <vx-icon size="s">create_new_folder</vx-icon>
          {{ t('notebook.first') }}
        </button>
      }
    </ng-container>
  `,
  styles: NAV_STYLES,
  host: { class: 'flex flex-col' },
})
export class NotebookTree {
  private readonly actions = inject(NotesActions);
  private readonly repository = inject(NotesWorkspaceRepository);

  protected readonly colors = NOTEBOOK_COLORS;
  protected readonly root = '__root__';

  private readonly notebooksQuery = injectQuery(() =>
    this.repository.notebooks()
  );
  private readonly createMutation = injectMutation(() =>
    this.repository.createNotebook()
  );
  private readonly updateMutation = injectMutation(() =>
    this.repository.updateNotebook()
  );

  private readonly expanded = signal<Set<string>>(loadExpanded());
  /** Parent notebook ID (or {@link root}) while creating a notebook. */
  protected readonly creatingIn = signal<string | null>(null);
  protected readonly renaming = signal<string | null>(null);
  protected readonly dropTarget = signal<string | null>(null);

  protected readonly nodes = computed(() =>
    notebookTree(this.notebooksQuery.data()?.data ?? [])
  );
  protected readonly visible = computed(() =>
    visibleNodes(this.nodes(), this.expanded())
  );

  protected isExpanded(id: string) {
    return this.expanded().has(id);
  }

  protected toggle(event: Event, id: string) {
    event.preventDefault();
    event.stopPropagation();
    this.setExpanded(id, !this.isExpanded(id));
  }

  protected startCreate(parentId: string | null) {
    if (parentId) {
      this.setExpanded(parentId, true);
    }
    this.renaming.set(null);
    this.creatingIn.set(parentId ?? this.root);
  }

  protected startRename(id: string) {
    this.creatingIn.set(null);
    this.renaming.set(id);
  }

  protected cancelName() {
    this.creatingIn.set(null);
    this.renaming.set(null);
  }

  protected commitName(value: string) {
    const name = value.trim();
    const parent = this.creatingIn();
    const renaming = this.renaming();
    this.cancelName();
    if (!name) {
      return;
    }
    if (parent) {
      this.createMutation.mutate({
        name,
        parentId: parent === this.root ? null : parent,
        color: NOTEBOOK_COLORS[this.nodes().length % NOTEBOOK_COLORS.length],
        orderIndex: this.nodes().length,
      });
    } else if (renaming) {
      this.updateMutation.mutate({ id: renaming, payload: { name } });
    }
  }

  protected onDragOver(event: DragEvent, id: string) {
    if (event.dataTransfer?.types.includes(NOTE_DRAG_TYPE)) {
      event.preventDefault();
      event.dataTransfer.dropEffect = 'move';
      this.dropTarget.set(id);
    }
  }

  protected onDrop(event: DragEvent, id: string) {
    const noteId = event.dataTransfer?.getData(NOTE_DRAG_TYPE);
    this.dropTarget.set(null);
    if (noteId) {
      event.preventDefault();
      this.actions.moveTo({ id: noteId }, id);
    }
  }

  private setExpanded(id: string, expanded: boolean) {
    this.expanded.update(current => {
      const next = new Set(current);
      if (expanded) {
        next.add(id);
      } else {
        next.delete(id);
      }
      saveExpanded(next);
      return next;
    });
  }
}

function loadExpanded(): Set<string> {
  try {
    return new Set(JSON.parse(localStorage.getItem(EXPANDED_KEY) ?? '[]'));
  } catch {
    return new Set();
  }
}

function saveExpanded(ids: Set<string>) {
  try {
    localStorage.setItem(EXPANDED_KEY, JSON.stringify([...ids]));
  } catch {
    // optional
  }
}
