import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Button } from '@vuestra/components/button';
import { Icon } from '@vuestra/components/icon';
import { Tooltip } from '@vuestra/components/tooltip';
import { injectMutation, injectQuery } from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { DocumentsRepository } from '@vuestra/documents/data-access';
import { DOCUMENTS_MANAGER, folderParams } from '../../model/documents-links';
import { documentsParams, UNFILED } from '../../model/documents-params';
import { DOCUMENTS_DRAG_TYPE, readDraggedDocuments } from '../../model/drag';
import { folderTree, visibleFolders } from '../../model/folder-tree';
import { DocumentsActions } from '../../state/documents-actions';
import { FolderMenu } from './folder-menu';
import { FolderNameInput } from './folder-name-input';
import { NAV_STYLES } from './nav-styles';

const EXPANDED_KEY = 'vuestra-documents.expanded-folders';

/**
 * The folders as a tree. Folders are created, renamed, moved and deleted
 * in place; dropping documents on a folder moves them there.
 */
@Component({
  selector: 'folder-tree',
  imports: [
    RouterLink,
    TranslocoDirective,
    Button,
    Icon,
    Tooltip,
    FolderMenu,
    FolderNameInput,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'documents.folders'">
      <div class="documents-nav-heading">
        <span class="grow">{{ t('title') }}</span>
        <button
          size="icon-xs"
          variant="none"
          vxButton
          [attr.aria-label]="t('create')"
          [vxTooltip]="t('create')"
          (click)="startCreate(null)"
        >
          <vx-icon size="s">add</vx-icon>
        </button>
      </div>

      <a
        class="documents-nav-link"
        queryParamsHandling="merge"
        [class.documents-drop-target]="dropTarget() === unfiled"
        [class.documents-nav-link-active]="params.folder() === unfiled"
        [queryParams]="link(unfiled)"
        [routerLink]="manager"
        (dragleave)="dropTarget.set(null)"
        (dragover)="onDragOver($event, unfiled)"
        (drop)="onDrop($event, null)"
      >
        <span class="size-4"></span>
        <vx-icon size="s">folder_off</vx-icon>
        <span class="grow truncate">{{ t('unfiled') }}</span>
      </a>

      @for (node of visible(); track node.folder.id) {
        @let folder = node.folder;
        @if (renaming() === folder.id) {
          <folder-name-input
            [depth]="node.depth"
            [value]="folder.name"
            (cancelled)="cancelName()"
            (committed)="commitName($event)"
          />
        } @else {
          <a
            class="documents-nav-link group"
            queryParamsHandling="merge"
            [class.documents-drop-target]="dropTarget() === folder.id"
            [class.documents-nav-link-active]="params.folder() === folder.id"
            [queryParams]="link(folder.id)"
            [routerLink]="manager"
            [style.padding-left.rem]="0.5 + node.depth * 0.9"
            (dblclick)="startRename(folder.id)"
            (dragleave)="dropTarget.set(null)"
            (dragover)="onDragOver($event, folder.id)"
            (drop)="onDrop($event, folder.id)"
          >
            <button
              class="flex size-4 items-center justify-center"
              type="button"
              [attr.aria-expanded]="isExpanded(folder.id)"
              [attr.aria-label]="t('toggle', { name: folder.name })"
              [class.invisible]="!node.hasChildren"
              (click)="toggle($event, folder.id)"
            >
              <vx-icon size="xs">{{
                isExpanded(folder.id) ? 'expand_more' : 'chevron_right'
              }}</vx-icon>
            </button>
            <vx-icon size="s">{{
              params.folder() === folder.id ? 'folder_open' : 'folder'
            }}</vx-icon>
            <span class="grow truncate">{{ folder.name }}</span>
            <span class="text-muted-foreground text-xs group-hover:hidden">{{
              folder.documentCount || ''
            }}</span>
            <folder-menu
              class="hidden group-hover:flex"
              [folder]="folder"
              (createSub)="startCreate(folder.id)"
              (deleted)="onDeleted(folder.id)"
              (rename)="startRename(folder.id)"
            />
          </a>
        }
        @if (creatingIn() === folder.id && isExpanded(folder.id)) {
          <folder-name-input
            [depth]="node.depth + 1"
            (cancelled)="cancelName()"
            (committed)="commitName($event)"
          />
        }
      }

      @if (creatingIn() === root) {
        <folder-name-input
          (cancelled)="cancelName()"
          (committed)="commitName($event)"
        />
      } @else if (foldersQuery.isSuccess() && nodes().length === 0) {
        <button
          class="documents-nav-link text-muted-foreground"
          type="button"
          (click)="startCreate(null)"
        >
          <vx-icon size="s">create_new_folder</vx-icon>
          {{ t('first') }}
        </button>
      }
    </ng-container>
  `,
  styles: NAV_STYLES,
  host: { class: 'flex flex-col' },
})
export class FolderTree {
  private readonly router = inject(Router);
  private readonly repository = inject(DocumentsRepository);
  private readonly actions = inject(DocumentsActions);
  protected readonly params = documentsParams();

  protected readonly manager = DOCUMENTS_MANAGER;
  protected readonly unfiled = UNFILED;
  protected readonly root = '__root__';

  protected readonly foldersQuery = injectQuery(() =>
    this.repository.folders()
  );
  private readonly createMutation = injectMutation(() =>
    this.repository.createFolder()
  );
  private readonly updateMutation = injectMutation(() =>
    this.repository.updateFolder()
  );

  private readonly expanded = signal<Set<string>>(loadExpanded());
  /** Parent folder ID (or {@link root}) while creating a folder. */
  protected readonly creatingIn = signal<string | null>(null);
  protected readonly renaming = signal<string | null>(null);
  protected readonly dropTarget = signal<string | null>(null);

  protected readonly nodes = computed(() =>
    folderTree(this.foldersQuery.data()?.data ?? [])
  );
  protected readonly visible = computed(() =>
    visibleFolders(this.nodes(), this.expanded())
  );

  protected link(folder: string) {
    return folderParams(folder);
  }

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
      this.createMutation.mutate(
        parent === this.root ? { name } : { name, parentId: parent }
      );
    } else if (renaming) {
      this.updateMutation.mutate({ id: renaming, payload: { name } });
    }
  }

  /** A deleted folder that is shown is left for all documents. */
  protected onDeleted(id: string) {
    if (this.params.folder() === id) {
      this.router.navigate([this.manager], {
        queryParams: { folder: null },
        queryParamsHandling: 'merge',
      });
    }
  }

  protected onDragOver(event: DragEvent, id: string) {
    if (event.dataTransfer?.types.includes(DOCUMENTS_DRAG_TYPE)) {
      event.preventDefault();
      event.dataTransfer.dropEffect = 'move';
      this.dropTarget.set(id);
    }
  }

  protected onDrop(event: DragEvent, folderId: string | null) {
    const ids = readDraggedDocuments(event);
    this.dropTarget.set(null);
    if (ids.length) {
      event.preventDefault();
      this.actions.moveTo(ids, folderId);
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
