import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatTabsModule } from '@angular/material/tabs';
import { CreateCommentDto } from '@eam-js/comments/api';
import { CommentItemList, CreateComment } from '@eam-js/comments/shared';
import { DateTimeDisplayComponent } from '@eam-js/components/date-time-display';
import { NotificationComponent } from '@eam-js/components/notification';
import { SkeletonDirective } from '@eam-js/components/skeleton';
import { ViewContainerComponent } from '@eam-js/components/view-container';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { UserAvatarComponent } from '@eam-js/users/ui';
import { ViewIssueStore } from '../view-issue-store';

@Component({
  selector: 'issue-activity',
  imports: [
    MatCardModule,
    MatTabsModule,
    TranslocoDirective,
    DateTimeDisplayComponent,
    NotificationComponent,
    SkeletonDirective,
    ViewContainerComponent,
    UserAvatarComponent,
    CommentItemList,
    CreateComment,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secViewIssue'">
      <h3>{{ t('activity') }}</h3>

      <mat-tab-group mat-align-tabs="start" mat-stretch-tabs="false">
        <mat-tab [label]="t('comments')">
          @if (issueQuery.isSuccess()) {
            <create-comment
              businessType="issue"
              class="d-block p-3"
              [businessIdentifier]="issueQuery.data().businessId"
              [error]="mutation.error()?.message || ''"
              [loading]="mutation.isPending()"
              (createComment)="createComment($event)"
              (resetState)="mutation.reset()"
            />
          }

          @if (comments.isSuccess()) {
            <comment-item-list [comments]="comments.data().data" />
          }
        </mat-tab>
        <mat-tab [label]="t('history')">
          <eamx-view-container
            [emptyTmp]="emptyTmp"
            [errorTmp]="errorTmp"
            [loadingTmp]="loadingTmp"
            [view]="issueHistoryView()"
            [viewTmp]="viewTmp"
          >
            <ng-template #viewTmp let-v="view">
              @for (revision of v.data || []; track revision) {
                <div class="grid grid-nogutter p-3">
                  <div class="col-fixed">
                    <user-avatar
                      [user]="{ id: '', name: revision.revisionInfo.modifier }"
                    />
                  </div>
                  <div class="col">
                    <div>
                      {{ revision.revisionInfo.modifier }}
                      <eamx-date-time
                        class="text-muted"
                        [date]="revision.revisionInfo.timestamp"
                      />
                    </div>
                    {{ revision.revisionType }}
                  </div>
                </div>
              }
            </ng-template>

            <ng-template #emptyTmp>
              <eamx-notification type="info">
                {{ t('noActivity') }}
              </eamx-notification>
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
              <eamx-notification type="error">{{ v.error }}</eamx-notification>
            </ng-template>
          </eamx-view-container>
        </mat-tab>
      </mat-tab-group>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IssueActivity {
  private readonly store = inject(ViewIssueStore);

  protected readonly issueQuery = this.store.issueQuery;
  protected readonly issueHistoryView = this.store.issueHistoryView;
  protected readonly comments = this.store.comments;

  protected readonly mutation = this.store.commentMutation;

  createComment(payload: CreateCommentDto) {
    if (this.comments.isSuccess()) {
      this.store.commentMutation.mutate(payload);
    }
  }
}
