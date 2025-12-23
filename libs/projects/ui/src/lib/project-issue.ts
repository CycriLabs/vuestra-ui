import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IssueDto } from '@eam-js/projects/api';
import { IssuePriorityTag } from './issue-priority-tag';
import { IssueTypeIcon } from './issue-type-icon';

@Component({
  selector: 'project-issue',
  imports: [RouterLink, IssuePriorityTag, IssueTypeIcon],
  template: `
    <div class="flex items-center gap-2">
      <issue-type-icon [type]="issue().type" />
      <a
        class="eamx-text-base eamx-text-bold"
        [routerLink]="[
          '/projects',
          issue().project.slug,
          'issues',
          issue().businessId,
        ]"
      >
        {{ issue().businessId }}: {{ issue().title }}
      </a>

      <div class="grow"></div>

      <issue-priority-tag [priority]="issue().priority" />
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectIssue {
  readonly issue = input.required<IssueDto>();
}
