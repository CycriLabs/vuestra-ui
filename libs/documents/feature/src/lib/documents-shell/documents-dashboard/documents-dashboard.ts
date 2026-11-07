import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { fileIcon, fileSize } from '@vuestra/attachments/shared';
import { Button } from '@vuestra/components/button';
import { CardImports } from '@vuestra/components/card';
import { DateTimeDisplayComponent } from '@vuestra/components/date-time-display';
import { EmptyState } from '@vuestra/components/empty-state';
import { FeatureShellActions } from '@vuestra/components/feature-shell-container';
import { FileUpload } from '@vuestra/components/file-upload';
import { Icon } from '@vuestra/components/icon';
import { ApiErrorBox } from '@vuestra/components/notification';
import { SkeletonComponent } from '@vuestra/components/skeleton';
import { Stat, Stats } from '@vuestra/components/stat';
import { Tooltip } from '@vuestra/components/tooltip';
import { injectQuery } from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { DocumentsRepository } from '@vuestra/documents/data-access';
import { DOCUMENTS_MANAGER } from '../../model/documents-links';
import {
  DEFAULT_SORT,
  DOCUMENTS_PARAMS,
  documentsFilter,
  UNCLASSIFIED,
} from '../../model/documents-params';
import { DocumentStatusTag } from '../../shared/document-status-tag';
import { DocumentsActions } from '../../state/documents-actions';
import { STATUS_VIEWS, typeShares } from './dashboard-model';

/** Documents listed as recently changed. */
const RECENT_COUNT = 8;

/**
 * Overview of the stored documents: totals, documents per status and type,
 * the recently changed documents and a quick upload.
 */
@Component({
  selector: 'documents-dashboard',
  imports: [
    RouterLink,
    TranslocoDirective,
    Button,
    CardImports,
    DateTimeDisplayComponent,
    EmptyState,
    FeatureShellActions,
    FileUpload,
    Icon,
    ApiErrorBox,
    SkeletonComponent,
    Stat,
    Stats,
    Tooltip,
    DocumentStatusTag,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'documents'">
      <ng-container *vxShellActions>
        <button
          variant="outline"
          vx-button
          [attr.aria-label]="t('actions.refresh')"
          [disabled]="statisticsQuery.isFetching()"
          [vxTooltip]="t('actions.refresh')"
          (click)="reload()"
        >
          <vx-icon>refresh</vx-icon>
        </button>
        <button vx-button (click)="actions.upload()">
          <vx-icon>upload</vx-icon>
          {{ t('actions.upload') }}
        </button>
      </ng-container>

      <div class="flex flex-col gap-6">
        @if (statisticsQuery.isError()) {
          <vx-api-error-box [query]="statisticsQuery" />
        } @else if (statisticsQuery.data(); as statistics) {
          <vx-stats class="w-full" direction="horizontal">
            <vx-stat [title]="t('stats.count')" [value]="statistics.count" />
            <vx-stat
              [title]="t('stats.size')"
              [value]="size(statistics.totalSize)"
            />
            <vx-stat
              [description]="t('stats.drafts-hint')"
              [title]="t('stats.drafts')"
              [value]="statistics.byStatus.DRAFT ?? 0"
            />
            <vx-stat
              [description]="t('stats.unclassified-hint')"
              [title]="t('stats.unclassified')"
              [value]="statistics.unclassified"
            />
          </vx-stats>
        } @else {
          <vx-skeleton height="6rem" width="100%" />
        }

        @if (statisticsQuery.data()?.count === 0) {
          <vx-empty-state
            icon="description"
            [text]="t('empty.text')"
            [title]="t('empty.title')"
          >
            <div slot="actions">
              <button vx-button (click)="actions.upload()">
                <vx-icon>upload</vx-icon>
                {{ t('actions.upload') }}
              </button>
            </div>
          </vx-empty-state>
        } @else {
          <div class="grid gap-3 lg:grid-cols-3">
            <vx-card class="lg:col-span-2">
              <vx-card-header>
                <vx-card-title>{{ t('overview.recent') }}</vx-card-title>
                <a
                  size="sm"
                  variant="link"
                  vx-button
                  [queryParams]="{ view: 'recent' }"
                  [routerLink]="manager"
                >
                  {{ t('overview.show-all') }}
                </a>
              </vx-card-header>
              <vx-card-content>
                @if (recentQuery.isError()) {
                  <vx-api-error-box [query]="recentQuery" />
                } @else if (recentQuery.isPending()) {
                  <vx-skeleton height="12rem" width="100%" />
                } @else {
                  <ul
                    class="flex flex-col divide-y"
                    [attr.aria-label]="t('overview.recent')"
                  >
                    @for (document of recent(); track document.id) {
                      <li>
                        <a
                          class="hover:bg-muted flex items-center gap-3 rounded-md px-2 py-2"
                          [queryParams]="documentParams(document.id)"
                          [routerLink]="manager"
                        >
                          <vx-icon class="text-muted-foreground" size="s">
                            {{ icon(document.fileType) }}
                          </vx-icon>
                          <span class="grow truncate text-sm">
                            {{ document.displayName }}
                          </span>
                          <document-status-tag [status]="document.status" />
                          <vx-date-time
                            class="text-muted-foreground hidden w-36 text-end text-xs sm:block"
                            [date]="document.updated"
                          />
                        </a>
                      </li>
                    }
                  </ul>
                }
              </vx-card-content>
            </vx-card>

            <div class="flex flex-col gap-3">
              <vx-card>
                <vx-card-header>
                  <vx-card-title>
                    {{ t('overview.quick-upload') }}
                  </vx-card-title>
                </vx-card-header>
                <vx-card-content>
                  <vx-file-upload
                    [multiple]="true"
                    (valueChange)="upload($event)"
                  />
                </vx-card-content>
              </vx-card>

              @if (statisticsQuery.data(); as statistics) {
                <vx-card>
                  <vx-card-header>
                    <vx-card-title>
                      {{ t('overview.by-status') }}
                    </vx-card-title>
                  </vx-card-header>
                  <vx-card-content>
                    <ul class="flex flex-col gap-1">
                      @for (entry of statusViews; track entry.status) {
                        <li>
                          <a
                            class="hover:bg-muted flex items-center gap-2 rounded-md px-2 py-1"
                            [queryParams]="{ view: entry.view }"
                            [routerLink]="manager"
                          >
                            <document-status-tag [status]="entry.status" />
                            <span class="grow"></span>
                            <span class="text-sm tabular-nums">
                              {{ statistics.byStatus[entry.status] ?? 0 }}
                            </span>
                          </a>
                        </li>
                      }
                    </ul>
                  </vx-card-content>
                </vx-card>
              }
            </div>

            @if (statisticsQuery.data(); as statistics) {
              <vx-card class="lg:col-span-3">
                <vx-card-header>
                  <vx-card-title>{{ t('overview.by-type') }}</vx-card-title>
                </vx-card-header>
                <vx-card-content>
                  <ul
                    class="grid gap-x-6 gap-y-2 md:grid-cols-2"
                    [attr.aria-label]="t('overview.by-type')"
                  >
                    @for (share of types(); track share.type) {
                      <li>
                        <a
                          class="hover:bg-muted flex flex-col gap-1 rounded-md px-2 py-1"
                          [queryParams]="{ type: share.type }"
                          [routerLink]="manager"
                        >
                          <span class="flex text-sm">
                            <span class="grow">{{
                              t('types.' + share.type)
                            }}</span>
                            <span class="tabular-nums">{{ share.count }}</span>
                          </span>
                          <span class="bg-muted h-1.5 rounded-full">
                            <span
                              class="bg-primary block h-full rounded-full"
                              [style.width.%]="share.percentage"
                            ></span>
                          </span>
                        </a>
                      </li>
                    } @empty {
                      <li class="text-muted-foreground text-sm">
                        {{ t('overview.no-types') }}
                      </li>
                    }
                  </ul>
                  @if (statistics.unclassified) {
                    <a
                      class="text-muted-foreground mt-3 block text-sm hover:underline"
                      [queryParams]="{ type: unclassified }"
                      [routerLink]="manager"
                    >
                      {{
                        t('overview.unclassified', {
                          count: statistics.unclassified,
                        })
                      }}
                    </a>
                  }
                </vx-card-content>
              </vx-card>
            }
          </div>
        }
      </div>
    </ng-container>
  `,
})
export class DocumentsDashboard {
  protected readonly actions = inject(DocumentsActions);
  private readonly repository = inject(DocumentsRepository);

  protected readonly manager = DOCUMENTS_MANAGER;
  protected readonly statusViews = STATUS_VIEWS;
  protected readonly unclassified = UNCLASSIFIED;

  protected readonly statisticsQuery = injectQuery(() =>
    this.repository.statistics()
  );
  protected readonly recentQuery = injectQuery(() =>
    this.repository.documents(
      documentsFilter({
        view: 'recent',
        folder: null,
        tag: null,
        search: null,
        type: null,
        kind: null,
        sort: DEFAULT_SORT,
        page: 1,
        pageSize: RECENT_COUNT,
      })
    )
  );

  protected readonly recent = computed(
    () => this.recentQuery.data()?.data ?? []
  );
  protected readonly types = computed(() => {
    const statistics = this.statisticsQuery.data();
    return statistics ? typeShares(statistics) : [];
  });

  protected size(bytes: number) {
    return fileSize(bytes);
  }

  protected icon(mimeType: string) {
    return fileIcon(mimeType);
  }

  protected documentParams(id: string) {
    return {
      [DOCUMENTS_PARAMS.view]: 'recent',
      [DOCUMENTS_PARAMS.document]: id,
    };
  }

  protected upload(files: File[]) {
    if (files.length) {
      this.actions.upload(files);
    }
  }

  protected reload() {
    void this.repository.invalidate();
  }
}
