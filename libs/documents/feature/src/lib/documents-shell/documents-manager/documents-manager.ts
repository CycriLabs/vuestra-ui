import { Component, computed, inject, signal } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { EmptyState } from '@vuestra/components/empty-state';
import {
  FeatureShellActions,
  FeatureShellTitle,
} from '@vuestra/components/feature-shell-container';
import { Icon } from '@vuestra/components/icon';
import { ApiErrorBox } from '@vuestra/components/notification';
import { SidePanel, SidePanelHeadless } from '@vuestra/components/side-panel';
import { Tooltip } from '@vuestra/components/tooltip';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { UNFILED } from '../../model/documents-params';
import { DocumentsActions } from '../../state/documents-actions';
import { DocumentDetails } from '../../document-details/document-details';
import { DocumentsBulkBar } from './documents-bulk-bar';
import { DocumentsFilterBar } from './documents-filter-bar';
import { DocumentsGrid } from './documents-grid';
import { DocumentsTable } from './documents-table';
import { DocumentsStore } from './documents.store';

/**
 * The documents of a view or folder, filtered, sorted and paged by the query
 * parameters, as a list or grid. Selected documents can be changed at once;
 * a clicked document opens in the details.
 */
@Component({
  selector: 'documents-manager',
  imports: [
    TranslocoDirective,
    ApiErrorBox,
    Button,
    EmptyState,
    FeatureShellActions,
    FeatureShellTitle,
    Icon,
    SidePanel,
    SidePanelHeadless,
    Tooltip,
    DocumentDetails,
    DocumentsBulkBar,
    DocumentsFilterBar,
    DocumentsGrid,
    DocumentsTable,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'documents'">
      <span *vxShellTitle>{{ title() ?? t('views.' + params.view()) }}</span>

      <ng-container *vxShellActions>
        <button
          variant="outline"
          vx-button
          [attr.aria-label]="t('actions.refresh')"
          [disabled]="store.documentsQuery.isFetching()"
          [vxTooltip]="t('actions.refresh')"
          (click)="store.reload()"
        >
          <vx-icon>refresh</vx-icon>
        </button>
        <button vx-button (click)="actions.upload()">
          <vx-icon>upload_file</vx-icon> {{ t('actions.upload') }}
        </button>
      </ng-container>

      <div
        class="flex flex-col gap-3 rounded-md outline-offset-4"
        [class.outline-2]="draggingFiles()"
        [class.outline-dashed]="draggingFiles()"
        [class.outline-primary]="draggingFiles()"
        (dragleave)="draggingFiles.set(false)"
        (dragover)="onDragOver($event)"
        (drop)="onDrop($event)"
      >
        <documents-filter-bar />

        @if (store.selected().length) {
          <documents-bulk-bar />
        }

        @if (store.documentsQuery.isError()) {
          <vx-api-error-box [query]="store.documentsQuery" />
        } @else if (isEmpty()) {
          <vx-empty-state
            [icon]="params.view() === 'trash' ? 'delete' : 'description'"
            [text]="t(emptyText())"
            [title]="t('empty.title')"
          >
            @if (params.hasFilters()) {
              <div slot="actions">
                <button
                  variant="outline"
                  vx-button
                  (click)="store.clearFilters()"
                >
                  <vx-icon>filter_list_off</vx-icon> {{ t('filter.clear') }}
                </button>
              </div>
            } @else if (params.view() !== 'trash') {
              <div slot="actions">
                <button vx-button (click)="actions.upload()">
                  <vx-icon>upload_file</vx-icon> {{ t('actions.upload') }}
                </button>
              </div>
            }
          </vx-empty-state>
        } @else if (params.display() === 'grid') {
          <documents-grid />
        } @else {
          <documents-table />
        }
      </div>

      <vx-side-panel
        position="right"
        [opened]="!!store.selectedDocument()"
        [width]="1024"
      >
        <ng-template vxHeadless>
          @if (store.selectedDocument(); as document) {
            <document-details
              [document]="document"
              (closePanel)="store.close()"
            />
          }
        </ng-template>
      </vx-side-panel>
    </ng-container>
  `,
  providers: [DocumentsStore],
})
export class DocumentsManager {
  protected readonly store = inject(DocumentsStore);
  protected readonly actions = inject(DocumentsActions);
  protected readonly params = this.store.params;

  /** The name of the shown folder; `null` shows the name of the view. */
  protected readonly title = computed(() => {
    const folder = this.params.folder();
    if (!folder) {
      return null;
    }
    return folder === UNFILED ? null : (this.store.folder()?.name ?? null);
  });

  /** Files dragged over the list are uploaded when dropped. */
  protected readonly draggingFiles = signal(false);

  protected readonly isEmpty = computed(
    () => this.store.documentsQuery.isSuccess() && this.store.totalCount() === 0
  );

  protected readonly emptyText = computed(() => {
    if (this.params.hasFilters()) {
      return 'empty.filtered';
    }
    if (this.params.folder()) {
      return 'empty.folder';
    }
    return this.params.view() === 'trash' ? 'empty.trash' : 'empty.text';
  });

  protected onDragOver(event: DragEvent) {
    if (
      event.dataTransfer?.types.includes('Files') &&
      this.params.view() !== 'trash'
    ) {
      event.preventDefault();
      event.dataTransfer.dropEffect = 'copy';
      this.draggingFiles.set(true);
    }
  }

  protected onDrop(event: DragEvent) {
    this.draggingFiles.set(false);
    const files = [...(event.dataTransfer?.files ?? [])];
    if (files.length && this.params.view() !== 'trash') {
      event.preventDefault();
      this.actions.upload(files);
    }
  }
}
