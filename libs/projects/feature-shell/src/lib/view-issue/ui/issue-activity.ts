import { Component, computed, inject } from '@angular/core';
import { CommentItemList, CreateComment } from '@vuestra/comments/shared';
import { CardImports } from '@vuestra/components/card';
import { DateTimeDisplayComponent } from '@vuestra/components/date-time-display';
import { NotificationBox } from '@vuestra/components/notification';
import { SkeletonDirective } from '@vuestra/components/skeleton';
import { SelectButtonImports } from '@vuestra/components/select-button';
import { ViewContainerComponent } from '@vuestra/components/view-container';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { PersonAvatarLazy } from '@vuestra/persons/shared';
import { linkedQueryParam } from '@vuestra/utilities/inject';
import { ViewIssueStore } from '../view-issue-store';

@Component({
  selector: 'issue-activity',
  imports: [
    CardImports,
    TranslocoDirective,
    DateTimeDisplayComponent,
    NotificationBox,
    SkeletonDirective,
    SelectButtonImports,
    ViewContainerComponent,
    PersonAvatarLazy,
    CommentItemList,
    CreateComment,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secViewIssue'">
      <vx-card>
        <vx-card-header>
          <vx-card-title>{{ t('activity') }}</vx-card-title>
          <vx-select-button
            [attr.aria-label]="t('activity')"
            [(value)]="selectedTab"
          >
            <vx-select-button-option value="comments">
              {{ t('comments') }}
              <span class="tabular-nums">{{ commentCount() }}</span>
            </vx-select-button-option>
            <vx-select-button-option value="history">
              {{ t('history') }}
            </vx-select-button-option>
            <vx-select-button-option value="timeLogs">
              {{ t('timeLogs') }}
            </vx-select-button-option>
          </vx-select-button>
        </vx-card-header>

        <vx-card-content class="flex flex-col gap-2">
          @switch (selectedTab()) {
            @case ('comments') {
              @if (issueQuery.isSuccess() && canEdit()) {
                <create-comment class="mb-2 block" [mutation]="mutation" />
              }

              @if (commentsQuery.isSuccess()) {
                <comment-item-list [comments]="commentsQuery.data().data" />
                @if (!canEdit() && commentsQuery.data().data.length === 0) {
                  <p class="text-muted-foreground text-sm">
                    {{ t('noComments') }}
                  </p>
                }
              }
            }
            @case ('history') {
              <vx-view-container
                [emptyTmp]="emptyTmp"
                [errorTmp]="errorTmp"
                [loadingTmp]="loadingTmp"
                [view]="issueHistoryView()"
                [viewTmp]="viewTmp"
              >
                <ng-template #viewTmp let-v="view">
                  <div class="flex flex-col">
                    @for (revision of v.data || []; track revision) {
                      <div class="flex items-center gap-3 p-2">
                        <person-avatar-lazy
                          [personId]="revision.revisionInfo.modifier"
                        />
                        <div class="flex flex-col gap-1">
                          <vx-date-time
                            class="text-muted-foreground"
                            [date]="revision.revisionInfo.timestamp"
                          />
                          <span>{{ revision.revisionType }}</span>
                        </div>
                      </div>
                    }
                  </div>
                </ng-template>

                <ng-template #emptyTmp>
                  <vx-notification-box type="info">
                    {{ t('noActivity') }}
                  </vx-notification-box>
                </ng-template>

                <ng-template #loadingTmp>
                  <div
                    *vxSkeleton="
                      true;
                      repeat: 4;
                      className: 'mb-2';
                      height: '36px'
                    "
                  ></div>
                </ng-template>

                <ng-template #errorTmp let-v="view">
                  <vx-notification-box type="error">
                    {{ v.error }}
                  </vx-notification-box>
                </ng-template>
              </vx-view-container>
            }
            @case ('timeLogs') {
              <div class="flex flex-col">
                @for (
                  timeLog of timeLogsQuery.data()?.data || [];
                  track timeLog.id
                ) {
                  <div class="flex items-center gap-3 p-2">
                    <person-avatar-lazy [personId]="timeLog.userId" />
                    <div class="flex flex-col gap-1">
                      <div class="flex">
                        <vx-date-time
                          class="text-muted-foreground"
                          [date]="timeLog.startTime"
                        />
                        -
                        <vx-date-time
                          class="text-muted-foreground"
                          [date]="timeLog.endTime"
                        />
                      </div>

                      <span>{{ timeLog.description }}</span>
                    </div>
                  </div>
                }
              </div>
            }
          }
        </vx-card-content>
      </vx-card>
    </ng-container>
  `,
})
export class IssueActivity {
  private readonly store = inject(ViewIssueStore);

  protected readonly canEdit = this.store.canEdit;
  protected readonly issueQuery = this.store.issueQuery;
  protected readonly issueHistoryView = this.store.issueHistoryView;
  protected readonly commentsQuery = this.store.commentsQuery;
  protected readonly timeLogsQuery = this.store.timeLogsQuery;
  protected readonly mutation = this.store.commentMutation;

  protected readonly selectedTab = linkedQueryParam('issueActivityTab', {
    defaultValue: 'comments',
  });

  protected readonly commentCount = computed(
    () => this.commentsQuery.data()?.meta.totalCount ?? ''
  );
}
