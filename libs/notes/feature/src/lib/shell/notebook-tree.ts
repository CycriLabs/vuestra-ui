import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AutofocusDirective } from '@eam-js/components/autofocus';
import { Button } from '@eam-js/components/button';
import { ConfirmationService } from '@eam-js/components/confirmation-dialog';
import { Icon } from '@eam-js/components/icon';
import { MenuImports } from '@eam-js/components/menu';
import { Tooltip } from '@eam-js/components/tooltip';
import { injectMutation, injectQuery } from '@eam-js/core/http';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { NotebookDto } from '@eam-js/notes/api';
import { NotesWorkspaceRepository } from '@eam-js/notes/data-access';
import { truthy } from '@eam-js/utilities/rxjs';
import { NOTE_DRAG_TYPE } from '../model/drag';
import { NotesActions } from '../state/notes-actions';
import { NAV_STYLES } from './nav-styles';

export const NOTEBOOK_COLORS = [
  '#64748b',
  '#2563eb',
  '#16a34a',
  '#ca8a04',
  '#ea580c',
  '#dc2626',
  '#db2777',
  '#9333ea',
];

interface TreeNode {
  notebook: NotebookDto;
  depth: number;
  hasChildren: boolean;
}

const EXPANDED_KEY = 'eam-notes.expanded-notebooks';

@Component({
  selector: 'notebook-tree',
  imports: [
    NgTemplateOutlet,
    RouterLink,
    RouterLinkActive,
    TranslocoDirective,
    AutofocusDirective,
    Button,
    Icon,
    MenuImports,
    Tooltip,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'notesApp'">
      <div class="notes-nav-heading">
        <span class="grow">{{ t('sidebar.notebooks') }}</span>
        <button
          eamxButton
          size="icon-xs"
          variant="none"
          [attr.aria-label]="t('notebook.create')"
          [eamxTooltip]="t('notebook.create')"
          (click)="startCreate(null)"
        >
          <eamx-icon size="s">add</eamx-icon>
        </button>
      </div>

      @for (node of visible(); track node.notebook.id) {
        @let notebook = node.notebook;
        @if (renaming() === notebook.id) {
          <ng-container
            *ngTemplateOutlet="
              nameInput;
              context: { $implicit: notebook.name, depth: node.depth }
            "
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
              <eamx-icon size="xs">{{
                isExpanded(notebook.id) ? 'expand_more' : 'chevron_right'
              }}</eamx-icon>
            </button>
            <span
              class="size-2.5 shrink-0 rounded-full"
              [style.background]="notebook.color || colors[0]"
            ></span>
            <span class="grow truncate">{{ notebook.name }}</span>
            <span class="eamx-text-muted-xs group-hover:hidden">{{
              notebook.noteCount || ''
            }}</span>
            <button
              class="hidden group-hover:flex"
              eamxButton
              size="icon-xs"
              variant="none"
              [attr.aria-label]="t('notebook.actions')"
              [eamxMenuTrigger]="notebookMenu"
              (click)="$event.preventDefault(); $event.stopPropagation()"
            >
              <eamx-icon size="s">more_horiz</eamx-icon>
            </button>
          </a>
          <eamx-menu #notebookMenu="ngMenu">
            <ng-template ngMenuContent>
              <button
                eamxMenuItem
                value="new"
                (click)="actions.create('PAGE', { notebookId: notebook.id })"
              >
                <eamx-icon size="s">note_add</eamx-icon>
                {{ t('notebook.new-note') }}
              </button>
              <button
                eamxMenuItem
                value="sub"
                (click)="startCreate(notebook.id)"
              >
                <eamx-icon size="s">create_new_folder</eamx-icon>
                {{ t('notebook.create-sub') }}
              </button>
              <button
                eamxMenuItem
                value="rename"
                (click)="startRename(notebook.id)"
              >
                <eamx-icon size="s">edit</eamx-icon>
                {{ t('notebook.rename') }}
              </button>
              <div class="flex gap-1 px-2 py-1.5">
                @for (color of colors; track color) {
                  <button
                    class="size-5 rounded-full"
                    type="button"
                    [attr.aria-label]="color"
                    [style.background]="color"
                    (click)="setColor(notebook, color)"
                  ></button>
                }
              </div>
              <eamx-menu-separator />
              <button
                eamxMenuItem
                value="delete"
                variant="destructive"
                (click)="remove(notebook)"
              >
                <eamx-icon size="s">delete</eamx-icon>
                {{ t('notebook.delete') }}
              </button>
            </ng-template>
          </eamx-menu>
        }
        @if (creatingIn() === notebook.id && isExpanded(notebook.id)) {
          <ng-container
            *ngTemplateOutlet="
              nameInput;
              context: { $implicit: '', depth: node.depth + 1 }
            "
          />
        }
      }

      @if (creatingIn() === root) {
        <ng-container
          *ngTemplateOutlet="nameInput; context: { $implicit: '', depth: 0 }"
        />
      } @else if (nodes().length === 0) {
        <button
          class="notes-nav-link text-on-muted"
          type="button"
          (click)="startCreate(null)"
        >
          <eamx-icon size="s">create_new_folder</eamx-icon>
          {{ t('notebook.first') }}
        </button>
      }

      <ng-template #nameInput let-depth="depth" let-value>
        <input
          class="bg-background border-primary my-0.5 h-8 rounded-md border px-2 text-sm outline-none"
          eamxAutofocus
          [attr.aria-label]="t('notebook.name')"
          [placeholder]="t('notebook.name')"
          [style.margin-left.rem]="0.5 + depth * 0.9"
          [value]="value"
          (blur)="commitName($any($event.target).value)"
          (keydown.enter)="$any($event.target).blur()"
          (keydown.escape)="cancelName()"
        />
      </ng-template>
    </ng-container>
  `,
  styles: NAV_STYLES,
  host: { class: 'flex flex-col' },
})
export class NotebookTree {
  protected readonly actions = inject(NotesActions);
  private readonly repository = inject(NotesWorkspaceRepository);
  private readonly confirmation = inject(ConfirmationService);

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
  private readonly deleteMutation = injectMutation(() =>
    this.repository.deleteNotebook()
  );

  private readonly expanded = signal<Set<string>>(loadExpanded());
  /** Parent notebook ID (or {@link root}) while creating a notebook. */
  protected readonly creatingIn = signal<string | null>(null);
  protected readonly renaming = signal<string | null>(null);
  protected readonly dropTarget = signal<string | null>(null);

  protected readonly nodes = computed<TreeNode[]>(() => {
    const notebooks = this.notebooksQuery.data()?.data ?? [];
    const ids = new Set(notebooks.map(n => n.id));
    const children = new Map<string | null, NotebookDto[]>();
    for (const notebook of notebooks) {
      // notebooks with a missing parent are shown at the top level
      const parent =
        notebook.parentId && ids.has(notebook.parentId)
          ? notebook.parentId
          : null;
      children.set(parent, [...(children.get(parent) ?? []), notebook]);
    }
    const result: TreeNode[] = [];
    const walk = (parent: string | null, depth: number) => {
      const list = (children.get(parent) ?? []).sort(
        (a, b) => a.orderIndex - b.orderIndex || a.name.localeCompare(b.name)
      );
      for (const notebook of list) {
        result.push({
          notebook,
          depth,
          hasChildren: children.has(notebook.id),
        });
        walk(notebook.id, depth + 1);
      }
    };
    walk(null, 0);
    return result;
  });

  protected readonly visible = computed(() => {
    const expanded = this.expanded();
    const byId = new Map(this.nodes().map(n => [n.notebook.id, n.notebook]));
    return this.nodes().filter(({ notebook }) => {
      let parent = notebook.parentId ? byId.get(notebook.parentId) : undefined;
      while (parent) {
        if (!expanded.has(parent.id)) {
          return false;
        }
        parent = parent.parentId ? byId.get(parent.parentId) : undefined;
      }
      return true;
    });
  });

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

  protected setColor(notebook: NotebookDto, color: string) {
    this.updateMutation.mutate({ id: notebook.id, payload: { color } });
  }

  protected remove(notebook: NotebookDto) {
    this.confirmation
      .open({
        title: 'notesApp.notebook.delete',
        message: 'notesApp.notebook.delete-message',
        params: { name: notebook.name },
      })
      .pipe(truthy())
      .subscribe(() => this.deleteMutation.mutate(notebook.id));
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
