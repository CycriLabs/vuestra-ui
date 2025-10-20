import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TruncatePipe } from '@eam-js/components/truncate';
import { IssueDto } from '@eam-js/projects/api';
import { IssuePriorityTag } from './issue-priority-tag';
import { IssueTypeIcon } from './issue-type-icon';

@Component({
  selector: 'project-issue',
  imports: [RouterLink, TruncatePipe, IssuePriorityTag, IssueTypeIcon],
  template: `<div class="d-flex align-items-center gap-2">
    <issue-type-icon [type]="issue().type" />
    <div class="d-flex flex-column w-100">
      <div class="d-flex align-items-center justify-content-between">
        <a
          class="mat-body-strong"
          [routerLink]="[
            '/projects',
            issue().project.slug,
            'issues',
            issue().businessId,
          ]"
        >
          {{ issue().businessId }}: {{ issue().title }}
        </a>

        <issue-priority-tag [priority]="issue().priority" />
      </div>

      <span
        class="text-muted text-small"
        [innerHTML]="issue().description | truncate: 50"
      ></span>
    </div>
  </div>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectIssue {
  readonly issue = input.required<IssueDto>();
}
