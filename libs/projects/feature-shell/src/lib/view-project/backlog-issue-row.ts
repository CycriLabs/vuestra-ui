import { booleanAttribute, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Avatar } from '@vuestra/components/avatar';
import { Icon } from '@vuestra/components/icon';
import {
  formatEstimation,
  IssueKey,
  IssuePriorityLabel,
  UnassignedAvatar,
  WorkflowStateLabel,
  WorkflowStateLabelModel,
} from '@vuestra/projects/ui';
import { ScrumIssue } from './scrum-layout';

/**
 * One line of the backlog: drag grip, key, title, state, priority, estimate
 * and assignee.
 */
@Component({
  selector: 'backlog-issue-row',
  imports: [
    RouterLink,
    Avatar,
    Icon,
    IssueKey,
    IssuePriorityLabel,
    UnassignedAvatar,
    WorkflowStateLabel,
  ],
  template: `
    <vx-icon
      aria-hidden="true"
      class="text-muted-foreground"
      size="s"
      [class.invisible]="!movable()"
    >
      drag_indicator
    </vx-icon>
    <issue-key [issue]="key()" />
    <a
      class="text-foreground min-w-0 truncate text-sm hover:underline"
      [routerLink]="link()"
    >
      {{ issue().title }}
    </a>
    <workflow-state-label class="text-sm max-md:hidden" [state]="state()" />
    <issue-priority-label
      class="text-sm max-md:hidden"
      [priority]="issue().priority"
    />
    <span
      class="text-end text-sm tabular-nums"
      [class.text-muted-foreground]="!estimation()"
    >
      {{ estimation() || '—' }}
    </span>
    @if (assigneeName(); as name) {
      <vx-avatar
        class="text-primary"
        role="img"
        shape="circle"
        shortLabel
        size="s"
        [attr.aria-label]="name"
        [attr.title]="name"
        [label]="name"
      />
    } @else {
      <unassigned-avatar size="s" />
    }
  `,
  host: {
    class:
      'grid grid-cols-[--spacing(4)_--spacing(28)_minmax(0,1fr)_--spacing(36)_--spacing(24)_--spacing(16)_--spacing(6)] max-md:grid-cols-[--spacing(4)_--spacing(28)_minmax(0,1fr)_--spacing(16)_--spacing(6)] items-center gap-3 px-3 py-2',
  },
})
export class BacklogIssueRow {
  readonly issue = input.required<ScrumIssue>();
  readonly projectSlug = input.required<string>();
  readonly state = input<WorkflowStateLabelModel>();
  readonly assigneeName = input<string>();
  /** Shows a drag handle. */
  readonly movable = input(true, { transform: booleanAttribute });

  protected readonly key = computed(() => ({
    businessId: this.issue().businessId,
    type: this.issue().type,
    project: { slug: this.projectSlug() },
  }));
  protected readonly link = computed(() => [
    '/projects',
    this.projectSlug(),
    'issues',
    this.issue().businessId,
  ]);
  protected readonly estimation = computed(() => {
    const estimation = this.issue().estimation;
    return estimation ? formatEstimation(estimation) : '';
  });
}
