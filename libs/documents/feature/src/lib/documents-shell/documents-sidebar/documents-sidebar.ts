import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from '@vuestra/components/button';
import { Icon } from '@vuestra/components/icon';
import { LocationService } from '@vuestra/components/navigation';
import { Tag } from '@vuestra/components/tag';
import { injectQuery } from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { DocumentsRepository } from '@vuestra/documents/data-access';
import {
  DOCUMENTS_MANAGER,
  tagParams,
  viewParams,
} from '../../model/documents-links';
import {
  DOCUMENTS_VIEWS,
  documentsParams,
  DocumentsView,
} from '../../model/documents-params';
import { DocumentsActions } from '../../state/documents-actions';
import { FolderTree } from './folder-tree';
import { NAV_STYLES } from './nav-styles';

const VIEW_ICONS: Record<DocumentsView, string> = {
  recent: 'schedule',
  all: 'description',
  drafts: 'edit_note',
  published: 'task',
  archived: 'archive',
  restored: 'restore_from_trash',
  trash: 'delete',
};

/** Navigation of the documents area: dashboard, views, folders and tags. */
@Component({
  selector: 'documents-sidebar',
  imports: [RouterLink, TranslocoDirective, Button, Icon, Tag, FolderTree],
  template: `
    <ng-container *transloco="let t; prefix: 'documents'">
      <button class="mb-3 w-full" vx-button (click)="actions.upload()">
        <vx-icon>upload_file</vx-icon>
        {{ t('actions.upload') }}
      </button>

      <nav class="flex flex-col gap-4" [attr.aria-label]="t('sidebar.label')">
        <div class="flex flex-col">
          <a
            class="documents-nav-link"
            routerLink="/documents/dashboard"
            [class.documents-nav-link-active]="onDashboard()"
          >
            <vx-icon size="s">space_dashboard</vx-icon>
            <span class="grow truncate">{{ t('dashboard') }}</span>
          </a>
          @for (view of views; track view) {
            <a
              class="documents-nav-link"
              queryParamsHandling="merge"
              [class.documents-nav-link-active]="isActive(view)"
              [queryParams]="viewLink(view)"
              [routerLink]="manager"
            >
              <vx-icon size="s">{{ icons[view] }}</vx-icon>
              <span class="grow truncate">{{ t('views.' + view) }}</span>
              @if (counts()[view]; as count) {
                <span class="text-muted-foreground text-xs">{{ count }}</span>
              }
            </a>
          }
        </div>

        <folder-tree />

        @if (tags().length) {
          <section class="flex flex-col">
            <span class="documents-nav-heading">{{ t('sidebar.tags') }}</span>
            <div class="flex flex-wrap gap-1 px-2">
              @for (tag of tags(); track tag.name) {
                <a
                  queryParamsHandling="merge"
                  vx-tag
                  [queryParams]="tagLink(tag.name)"
                  [routerLink]="manager"
                  [selected]="params.tag() === tag.name"
                >
                  #{{ tag.name }}
                  <span class="text-muted-foreground">{{ tag.count }}</span>
                </a>
              }
            </div>
          </section>
        }
      </nav>
    </ng-container>
  `,
  styles: NAV_STYLES,
  host: { class: 'flex flex-col' },
})
export class DocumentsSidebar {
  protected readonly actions = inject(DocumentsActions);
  private readonly repository = inject(DocumentsRepository);
  private readonly location = inject(LocationService);
  protected readonly params = documentsParams();

  protected readonly manager = DOCUMENTS_MANAGER;
  protected readonly views = DOCUMENTS_VIEWS;
  protected readonly icons = VIEW_ICONS;

  private readonly tagsQuery = injectQuery(() => this.repository.tags());
  private readonly statisticsQuery = injectQuery(() =>
    this.repository.statistics()
  );

  protected readonly tags = computed(
    () => this.tagsQuery.data()?.data.slice(0, 30) ?? []
  );
  protected readonly counts = computed<Partial<Record<DocumentsView, number>>>(
    () => {
      const statistics = this.statisticsQuery.data();
      if (!statistics) {
        return {};
      }
      return {
        all: statistics.count,
        drafts: statistics.byStatus.DRAFT,
        published: statistics.byStatus.PUBLISHED,
        archived: statistics.byStatus.ARCHIVED,
        restored: statistics.byStatus.RECOVERED,
        trash: statistics.byStatus.DELETED,
      };
    }
  );

  private readonly onManager = computed(() =>
    this.location.currentPath().startsWith(DOCUMENTS_MANAGER.slice(1))
  );
  protected readonly onDashboard = computed(() =>
    this.location.currentPath().startsWith('documents/dashboard')
  );

  protected isActive(view: DocumentsView) {
    return (
      this.onManager() && !this.params.folder() && this.params.view() === view
    );
  }

  protected viewLink(view: DocumentsView) {
    return viewParams(view);
  }

  protected tagLink(tag: string) {
    return tagParams(tag, this.params.tag());
  }
}
