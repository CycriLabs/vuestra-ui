import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatTabsModule } from '@angular/material/tabs';
import { CreateCommentDto } from '@eam-js/comments/api';
import { CommentItemList, CreateComment } from '@eam-js/comments/shared';
import { DateTimeDisplayComponent } from '@eam-js/components/date-time-display';
import { NotificationComponent } from '@eam-js/components/notification';
import { SkeletonDirective } from '@eam-js/components/skeleton';
import { ViewContainerComponent } from '@eam-js/components/view-container';
import { TranslocoPipe } from '@eam-js/core/i18n';
import { UserAvatarComponent } from '@eam-js/users/ui';
import { ViewIssueStore } from '../view-issue.store';

@Component({
  selector: 'issue-activity',
  imports: [
    MatCardModule,
    MatTabsModule,
    DateTimeDisplayComponent,
    NotificationComponent,
    SkeletonDirective,
    ViewContainerComponent,
    UserAvatarComponent,
    TranslocoPipe,
    CommentItemList,
    CreateComment,
  ],
  templateUrl: './issue-activity.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IssueActivityComponent {
  private readonly store = inject(ViewIssueStore);

  protected readonly issue = this.store.issue;
  protected readonly issueHistoryView = this.store.issueHistoryView;
  protected readonly comments = this.store.comments;

  protected readonly mutation = this.store.commentMutation;

  createComment(payload: CreateCommentDto) {
    if (this.comments.isSuccess()) {
      this.store.commentMutation.mutate(payload);
    }
  }
}
