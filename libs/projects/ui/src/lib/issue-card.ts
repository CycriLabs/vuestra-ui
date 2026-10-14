import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IssueDto, ProjectDto } from '@eam-js/projects/api';
import { IssuePriorityTag } from './issue-priority-tag';
import { IssueTypeIcon } from './issue-type-icon';

export type IssueCardModel = Pick<
  IssueDto,
  'businessId' | 'title' | 'type' | 'priority' | 'estimation'
> & { project: Pick<ProjectDto, 'slug'> };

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
 * issue. The assignee avatar is projected via the `issueCardAssignee`
 * attribute, as resolving the person is up to the consumer.
 */
@Component({
  selector: 'issue-card',
  imports: [RouterLink, IssuePriorityTag, IssueTypeIcon],
  template: `
    <a
      class="bg-card text-card-foreground hover:bg-muted flex flex-col gap-2 rounded-lg border p-3 shadow-sm"
      [routerLink]="link()"
    >
      <span class="vx-text-sm vx-text-bold line-clamp-2 break-words">
        {{ issue().title }}
      </span>

      <div class="flex items-center gap-2">
        <issue-type-icon [type]="issue().type" />
        <span class="vx-text-muted-xs">{{ issue().businessId }}</span>

        <div class="grow"></div>

        @if (estimation(); as estimation) {
          <span class="vx-text-muted-xs">{{ estimation }}</span>
        }
        <issue-priority-tag [priority]="issue().priority" />
        <ng-content select="[issueCardAssignee]" />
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
