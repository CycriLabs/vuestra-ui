import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  computed,
  input,
} from '@angular/core';
import { MatDivider } from '@angular/material/divider';
import { NotificationComponent } from '@eam-js/components/notification';
import { SkeletonDirective } from '@eam-js/components/skeleton';
import {
  ViewContainerComponent,
  ViewState,
} from '@eam-js/components/view-container';
import { HttpError } from '@eam-js/core/http';
import { IssueDto } from '@eam-js/projects/api';
import { ProjectIssueComponent } from '../project-issue/project-issue.component';

@Component({
  selector: 'project-issues',
  imports: [
    MatDivider,
    NotificationComponent,
    SkeletonDirective,
    ViewContainerComponent,
    ProjectIssueComponent,
  ],
  template: `<h4>Recent Issues</h4>
    <eamx-view-container
      [emptyTmp]="emptyTmp"
      [errorTmp]="errorTmp"
      [loadingTmp]="loadingTmp"
      [view]="view()"
      [viewTmp]="viewTmp"
    >
      <ng-template #viewTmp let-v="view">
        @for (issue of v.data; track issue.businessId) {
          <project-issue [issue]="issue" />
          @if (!$last) {
            <mat-divider class="my-2 divider" />
          }
        }
      </ng-template>

      <ng-template #emptyTmp>
        <eamx-notification type="info">No issues available</eamx-notification>
      </ng-template>

      <ng-template #loadingTmp>
        <div
          *eamxSkeleton="true; repeat: 4; className: 'mb-2'; height: '36px'"
        ></div>
      </ng-template>

      <ng-template #errorTmp let-v="view">
        <eamx-notification type="error">{{ v.error }}</eamx-notification>
      </ng-template>
    </eamx-view-container>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectIssuesComponent {
  readonly issues = input.required<IssueDto[]>();
  readonly loading = input(false, { transform: booleanAttribute });
  readonly error = input<HttpError | undefined>(undefined);

  protected readonly view = computed<ViewState<IssueDto[]>>(() => ({
    data: this.issues(),
    loading: this.loading(),
    loaded: !this.loading(),
    error: this.error()?.message,
  }));
}
