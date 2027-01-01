import { Location } from '@angular/common';
import {
  booleanAttribute,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import { Avatar } from '@vuestra/components/avatar';
import { Icon } from '@vuestra/components/icon';
import { IssueDto, ProjectDto } from '@vuestra/projects/api';
import { IssueKey } from './issue-key';
import { IssuePriorityLabel } from './issue-priority-label';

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
 * Compact issue card for boards: the title first, then the type, key,
 * estimate, the priority unless it's Normal and the assignee if there is one.
 * The card is a link to the page of the issue, e.g. for a new tab; a plain
 * click or Enter emits `opened` instead. The assignee has to be resolved by the
 * consumer.
 */
@Component({
  selector: 'issue-card',
  imports: [Avatar, Icon, IssueKey, IssuePriorityLabel],
  template: `
    <a
      #link
      class="bg-card text-card-foreground hover:border-ring/50 flex flex-col gap-2 rounded-lg border px-3 py-2.5 shadow-xs"
      [attr.aria-current]="active() || null"
      [class.border-ring]="active()"
      [href]="href()"
      (click)="onClick($event)"
    >
      <span class="line-clamp-2 text-sm font-medium break-words">
        {{ issue().title }}
      </span>

      <div class="flex min-w-0 items-center gap-2">
        <issue-key plain [issue]="issue()" />

        <div class="grow"></div>

        @if (estimation(); as estimation) {
          <span
            class="text-muted-foreground flex items-center gap-0.5 text-xs tabular-nums"
          >
            <vx-icon aria-hidden="true" size="xs"> schedule </vx-icon>
            {{ estimation }}
          </span>
        }
        @if (issue().priority !== 'NORMAL') {
          <issue-priority-label class="text-xs" [priority]="issue().priority" />
        }
        @if (issue().assignee; as assignee) {
          <vx-avatar
            class="text-primary"
            role="img"
            shape="circle"
            shortLabel
            size="s"
            [attr.aria-label]="assignee.name"
            [attr.title]="assignee.name"
            [label]="assignee.name"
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
  /** Marks the card of the issue that is open beside the board. */
  readonly active = input(false, { transform: booleanAttribute });

  readonly opened = output<void>();

  private readonly router = inject(Router);
  private readonly location = inject(Location);
  private readonly link =
    viewChild.required<ElementRef<HTMLAnchorElement>>('link');

  // not a `routerLink`, which would navigate on a plain click
  protected readonly href = computed(() => {
    const { project, businessId } = this.issue();
    return this.location.prepareExternalUrl(
      this.router.serializeUrl(
        this.router.createUrlTree([
          '/projects',
          project.slug,
          'issues',
          businessId,
        ])
      )
    );
  });
  protected readonly estimation = computed(() => {
    const estimation = this.issue().estimation;
    return estimation == null ? undefined : formatEstimation(estimation);
  });

  focus() {
    this.link().nativeElement.focus();
  }

  /** Leaves clicks for a new tab, a new window or a download to the browser. */
  protected onClick(event: MouseEvent) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    this.opened.emit();
  }
}
