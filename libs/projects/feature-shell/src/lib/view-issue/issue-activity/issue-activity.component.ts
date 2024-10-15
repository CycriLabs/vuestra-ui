import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { DateTimeDisplayComponent } from '@eam-js/components/date-time-display';
import { NotificationComponent } from '@eam-js/components/notification';
import { SkeletonDirective } from '@eam-js/components/skeleton';
import { ViewContainerComponent } from '@eam-js/components/view-container';
import { UserAvatarComponent } from '@eam-js/users/ui';
import { LetDirective } from '@ngrx/component';
import { IssueActivityStore } from './issue-activity.store';

@Component({
  standalone: true,
  imports: [
    CommonModule,
    LetDirective,
    MatCardModule,
    DateTimeDisplayComponent,
    NotificationComponent,
    SkeletonDirective,
    ViewContainerComponent,
    UserAvatarComponent,
  ],
  selector: 'issue-activity',
  templateUrl: './issue-activity.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [IssueActivityStore],
})
export class IssueActivityComponent {
  view$ = this.store.view$;

  constructor(private readonly store: IssueActivityStore) {}
}
