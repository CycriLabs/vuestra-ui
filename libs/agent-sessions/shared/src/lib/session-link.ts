import {
  booleanAttribute,
  Component,
  computed,
  inject,
  input,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { AgentSessionLinkDto } from '@vuestra/agent-sessions/api';
import { SkeletonDirective } from '@vuestra/components/skeleton';
import { Tag } from '@vuestra/components/tag';
import { injectQuery } from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { ISSUES_KEYS, IssuesApiService } from '@vuestra/projects/data-access';
import { lastValueFrom } from 'rxjs';
import { parseGitHubLink } from './github-link';
import { provideAgentSessionsSharedI18nScope } from './i18n';

/** Keys and projects of issues hardly change, and lists show many of them. */
const ISSUE_STALE_TIME = 5 * 60 * 1000;

/**
 * A link of a session: a GitHub issue or pull request, opened in a new tab,
 * or a Vuestra issue, whose key is loaded.
 */
@Component({
  selector: 'session-link',
  imports: [RouterLink, SkeletonDirective, Tag, TranslocoDirective],
  template: `
    <ng-container *transloco="let t; prefix: 'agentSessionsShared.links'">
      @if (github(); as github) {
        @let type = t(github.type);
        <a
          outline
          rel="noopener noreferrer"
          target="_blank"
          vx-tag
          [attr.aria-label]="type + ' ' + github.label"
          [href]="github.url"
          [prependIcon]="
            github.type === 'GITHUB_PULL_REQUEST' ? 'merge' : 'adjust'
          "
          [title]="type + ' ' + github.label"
        >
          {{ short() ? github.shortLabel : github.label }}
        </a>
      } @else if (issueQuery.data(); as issue) {
        <a
          outline
          prependIcon="task_alt"
          vx-tag
          [routerLink]="[
            '/projects',
            issue.project.slug,
            'issues',
            issue.businessId,
          ]"
          [title]="issue.title"
        >
          {{ issue.businessId }}
        </a>
      } @else if (issueQuery.isLoading()) {
        <span *vxSkeleton="true; width: '72px'; height: '20px'"></span>
      } @else {
        <span class="text-muted-foreground text-xs">
          {{ t('unavailable') }}
        </span>
      }
    </ng-container>
  `,
  providers: [provideAgentSessionsSharedI18nScope()],
  host: { class: 'inline-flex max-w-full' },
})
export class SessionLink {
  readonly link = input.required<AgentSessionLinkDto>();
  /** Leaves out the owner of the GitHub repository, e.g. in a table. */
  readonly short = input(false, { transform: booleanAttribute });

  private readonly issuesApiService = inject(IssuesApiService);

  protected readonly github = computed(() => parseGitHubLink(this.link().url));

  protected readonly issueQuery = injectQuery(() => {
    const id = this.link().issueId ?? '';
    return {
      queryKey: ISSUES_KEYS.issue(id),
      queryFn: () => lastValueFrom(this.issuesApiService.readOne(id)),
      enabled: !!id,
      staleTime: ISSUE_STALE_TIME,
    };
  });
}
