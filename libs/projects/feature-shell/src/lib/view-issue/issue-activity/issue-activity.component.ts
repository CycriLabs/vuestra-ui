import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { DateTimeDisplayComponent } from '@eam-js/components/date-time-display';
import { NotificationComponent } from '@eam-js/components/notification';
import { SkeletonDirective } from '@eam-js/components/skeleton';
import { ViewContainerComponent } from '@eam-js/components/view-container';
import { TranslocoPipe } from '@eam-js/core/i18n';
import { UserAvatarComponent } from '@eam-js/users/ui';
import { IssueActivityStore } from './issue-activity.store';

@Component({
  imports: [
    MatCardModule,
    DateTimeDisplayComponent,
    NotificationComponent,
    SkeletonDirective,
    ViewContainerComponent,
    UserAvatarComponent,
    TranslocoPipe,
  ],
  selector: 'issue-activity',
  templateUrl: './issue-activity.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [IssueActivityStore],
})
export class IssueActivityComponent {
  private readonly store = inject(IssueActivityStore);

  view = this.store.view;
}
