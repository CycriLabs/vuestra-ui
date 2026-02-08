import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommentItemList, CreateComment } from '@eam-js/comments/shared';
import { DateTimeDisplayComponent } from '@eam-js/components/date-time-display';
import { NotificationBox } from '@eam-js/components/notification';
import { SkeletonDirective } from '@eam-js/components/skeleton';
import { TabImports } from '@eam-js/components/tabs';
import { ViewContainerComponent } from '@eam-js/components/view-container';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { PersonAvatarLazy } from '@eam-js/persons/shared';
import { linkedQueryParam } from '@eam-js/utilities/inject';
import { ViewIssueStore } from '../view-issue-store';

@Component({
  selector: 'issue-activity',
  imports: [
    TranslocoDirective,
    DateTimeDisplayComponent,
    NotificationBox,
    SkeletonDirective,
    TabImports,
    ViewContainerComponent,
    PersonAvatarLazy,
    CommentItemList,
    CreateComment,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secViewIssue'">
      <h3 class="text-xl font-bold">{{ t('activity') }}</h3>

      <eamx-tab-group stretchTabs="false" [(selectedTab)]="selectedTab">
        <eamx-tab value="comments" [label]="t('comments')">
          @if (issueQuery.isSuccess()) {
            <create-comment class="block p-3" [mutation]="mutation" />
          }

          @if (commentsQuery.isSuccess()) {
            <comment-item-list [comments]="commentsQuery.data().data" />
          }
        </eamx-tab>
        <eamx-tab value="history" [label]="t('history')">
          <eamx-view-container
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
                      <eamx-date-time
                        class="eamx-text-muted"
                        [date]="revision.revisionInfo.timestamp"
                      />
                      <span>{{ revision.revisionType }}</span>
                    </div>
                  </div>
                }
              </div>
            </ng-template>

            <ng-template #emptyTmp>
              <eamx-notification-box type="info">
                {{ t('noActivity') }}
              </eamx-notification-box>
            </ng-template>

            <ng-template #loadingTmp>
              <div
                *eamxSkeleton="
                  true;
                  repeat: 4;
                  className: 'mb-2';
                  height: '36px'
                "
              ></div>
            </ng-template>

            <ng-template #errorTmp let-v="view">
              <eamx-notification-box type="error">
                {{ v.error }}
              </eamx-notification-box>
            </ng-template>
          </eamx-view-container>
        </eamx-tab>
        <eamx-tab value="timeLogs" [label]="t('timeLogs')">
          <div class="flex flex-col">
            @for (
              timeLog of timeLogsQuery.data()?.data || [];
              track timeLog.id
            ) {
              <div class="flex items-center gap-3 p-2">
                <person-avatar-lazy [personId]="timeLog.userId" />
                <div class="flex flex-col gap-1">
                  <div class="flex">
                    <eamx-date-time
                      class="eamx-text-muted"
                      [date]="timeLog.startTime"
                    />
                    -
                    <eamx-date-time
                      class="eamx-text-muted"
                      [date]="timeLog.endTime"
                    />
                  </div>

                  <span>{{ timeLog.description }}</span>
                </div>
              </div>
            }
          </div>
        </eamx-tab>
      </eamx-tab-group>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IssueActivity {
  private readonly store = inject(ViewIssueStore);

  protected readonly issueQuery = this.store.issueQuery;
  protected readonly issueHistoryView = this.store.issueHistoryView;
  protected readonly commentsQuery = this.store.commentsQuery;
  protected readonly timeLogsQuery = this.store.timeLogsQuery;
  protected readonly mutation = this.store.commentMutation;

  protected readonly selectedTab = linkedQueryParam('issueActivityTab', {
    defaultValue: 'comments',
  });
}
