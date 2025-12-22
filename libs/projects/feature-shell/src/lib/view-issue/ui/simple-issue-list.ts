import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PersonAvatarLazy } from '@eam-js/persons/shared';
import { IssueDto } from '@eam-js/projects/api';
import { IssuePriorityTag, IssueTypeIcon } from '@eam-js/projects/ui';

@Component({
  selector: 'simple-issue-list',
  imports: [RouterLink, PersonAvatarLazy, IssueTypeIcon, IssuePriorityTag],
  template: `
    <ul class="flex flex-col rounded-xl border">
      @for (issue of issues(); track issue.businessId) {
        <a
          class="flex items-center gap-3 border-b p-2 last:border-0"
          [routerLink]="[
            '/projects',
            issue.project.slug,
            'issues',
            issue.businessId,
          ]"
        >
          <issue-type-icon [type]="issue.type" />
          <span>{{ issue.businessId }}</span>
          <span class="grow">{{ issue.title }}</span>

          @if (issue.assignee) {
            <person-avatar-lazy
              cardTrigger="hover"
              showInfo="false"
              [personId]="issue.assignee"
            />
          }
          <issue-priority-tag [priority]="issue.priority" />
        </a>
      }
    </ul>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SimpleIssueList {
  readonly issues = input.required<IssueDto[]>();
}
