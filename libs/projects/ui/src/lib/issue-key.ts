import { booleanAttribute, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IssueDto, ProjectDto } from '@vuestra/projects/api';
import { IssueTypeIcon } from './issue-type-icon';

export type IssueKeyModel = Pick<IssueDto, 'businessId' | 'type'> & {
  project: Pick<ProjectDto, 'slug'>;
};

/**
 * Type icon and business ID of an issue, e.g. in tables and backlog rows.
 * Links to the issue unless `plain` is set.
 */
@Component({
  selector: 'issue-key',
  imports: [RouterLink, IssueTypeIcon],
  template: `
    @if (plain()) {
      <span
        class="text-muted-foreground inline-flex items-center gap-1.5 whitespace-nowrap"
      >
        <issue-type-icon size="s" [type]="issue().type" />
        <span class="font-mono text-[12.5px]">{{ issue().businessId }}</span>
      </span>
    } @else {
      <a
        class="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 whitespace-nowrap"
        [routerLink]="link()"
      >
        <issue-type-icon size="s" [type]="issue().type" />
        <span class="font-mono text-[12.5px]">{{ issue().businessId }}</span>
      </a>
    }
  `,
  host: { class: 'inline-flex' },
})
export class IssueKey {
  readonly issue = input.required<IssueKeyModel>();
  /** Renders the key without link, e.g. inside another link. */
  readonly plain = input(false, { transform: booleanAttribute });

  protected readonly link = computed(() => [
    '/projects',
    this.issue().project.slug,
    'issues',
    this.issue().businessId,
  ]);
}
