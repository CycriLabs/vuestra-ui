import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Avatar } from '@vuestra/components/avatar';
import { IssueDto, ProjectDto } from '@vuestra/projects/api';
import { IssuePriorityTag } from './issue-priority-tag';
import { IssueTypeIcon } from './issue-type-icon';

export type IssueCardModel = Pick<
  IssueDto,
  'businessId' | 'title' | 'type' | 'priority' | 'estimation'
> & {
  project: Pick<ProjectDto, 'slug'>;
  assignee?: IssueCardAssignee;
};

/**
 * Already resolved assignee shown as avatar on the card.
 */
export interface IssueCardAssignee {
  name: string;
  image?: string;
}

/**
 * Formats an estimation given in minutes as hours and minutes, e.g. `1h 30m`.
 */
export function formatEstimation(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;

  if (hours === 0) {
    return `${rest}m`;
  }
  return rest === 0 ? `${hours}h` : `${hours}h ${rest}m`;
}

/**
 * Compact issue card for boards and the backlog. Clicking the card opens the
 * issue. The assignee has to be resolved by the consumer.
 */
@Component({
  selector: 'issue-card',
  imports: [RouterLink, Avatar, IssuePriorityTag, IssueTypeIcon],
  template: `
    <a
      class="bg-card text-card-foreground hover:bg-muted flex flex-col gap-2 rounded-lg border p-3 shadow-sm"
      [routerLink]="link()"
    >
      <span class="line-clamp-2 text-sm font-bold break-words">
        {{ issue().title }}
      </span>

      <div class="flex items-center gap-2">
        <issue-type-icon [type]="issue().type" />
        <span class="text-muted-foreground text-xs">{{
          issue().businessId
        }}</span>

        <div class="grow"></div>

        @if (estimation(); as estimation) {
          <span class="text-muted-foreground text-xs">{{ estimation }}</span>
        }
        <issue-priority-tag [priority]="issue().priority" />
        @if (issue().assignee; as assignee) {
          <vx-avatar
            shape="circle"
            shortLabel
            size="s"
            [ariaLabel]="assignee.name"
            [attr.title]="assignee.name"
            [image]="assignee.image"
            [label]="assignee.image ? undefined : assignee.name"
          />
        }
      </div>
    </a>
  `,
  host: {
    class: 'block',
  },
})
export class IssueCard {
  readonly issue = input.required<IssueCardModel>();

  protected readonly link = computed(() => [
    '/projects',
    this.issue().project.slug,
    'issues',
    this.issue().businessId,
  ]);
  protected readonly estimation = computed(() => {
    const estimation = this.issue().estimation;
    return estimation == null ? undefined : formatEstimation(estimation);
  });
}
