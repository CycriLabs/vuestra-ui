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
      <span class="text-muted-foreground flex items-center gap-1.5">
        <issue-type-icon size="s" [type]="issue().type" />
        <span class="leading-none">{{ issue().businessId }}</span>
      </span>
    } @else {
      <a
        class="text-muted-foreground hover:text-foreground flex items-center gap-1.5"
        [routerLink]="link()"
      >
        <issue-type-icon size="s" [type]="issue().type" />
        <span class="leading-none">{{ issue().businessId }}</span>
      </a>
    }
  `,
  // a block, so the cell centers it instead of aligning it at the baseline
  host: { class: 'flex whitespace-nowrap tabular-nums' },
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
