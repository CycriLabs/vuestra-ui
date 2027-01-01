import { Component, computed, inject, model, signal } from '@angular/core';
import { parseGitHubLink } from '@vuestra/agent-sessions/shared';
import { Select, SelectLabelDef } from '@vuestra/components/select';
import { injectQuery } from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { IssueDto } from '@vuestra/projects/api';
import { ISSUES_KEYS, IssuesApiService } from '@vuestra/projects/data-access';
import { lastValueFrom } from 'rxjs';

/** Most issues offered for a search. */
const MAX_ISSUES = 10;

interface LinkOption {
  /** Value of the filter `link` of the API. */
  value: string;
  label: string;
}

function issueOption({ id, businessId, title }: IssueDto): LinkOption {
  return { value: id, label: `${businessId} ${title}` };
}

/**
 * Picks the issue or pull request to find the sessions of: searches the
 * Vuestra issues by key or title, and takes the pasted URL of a GitHub issue
 * or pull request. The API needs the ID of a Vuestra issue, which users
 * don't know.
 */
@Component({
  selector: 'link-filter',
  imports: [Select, SelectLabelDef, TranslocoDirective],
  template: `
    <vx-select
      *transloco="let t; prefix: 'agentSessions.filters'"
      bindLabel="label"
      bindValue="value"
      [ariaLabel]="t('link')"
      [filterLocally]="false"
      [items]="options()"
      [loading]="issuesQuery.isFetching()"
      [loadingText]="t('linkLoading')"
      [notFoundText]="t(issuesQuery.isError() ? 'linkError' : 'linkNotFound')"
      [placeholder]="t('link')"
      [searchPlaceholder]="t('linkSearch')"
      [value]="value()"
      [(expanded)]="expanded"
      (search)="search.set($event.trim())"
      (valueChange)="value.set($event)"
    >
      <ng-template vxSelectLabel>{{ selected()?.label }}</ng-template>
    </vx-select>
  `,
  host: { class: 'block w-56' },
})
export class LinkFilter {
  /** URL of a GitHub issue or pull request, or ID of a Vuestra issue. */
  readonly value = model<string | null>(null);

  private readonly issuesApiService = inject(IssuesApiService);

  protected readonly expanded = signal(false);
  protected readonly search = signal('');

  private readonly github = computed(() => parseGitHubLink(this.search()));

  protected readonly issuesQuery = injectQuery(() => {
    const params = {
      ...(this.search() && { search: this.search() }),
      $top: MAX_ISSUES,
    };
    return {
      queryKey: ISSUES_KEYS.criteria(params),
      queryFn: () => lastValueFrom(this.issuesApiService.read(params)),
      enabled: this.expanded() && !this.github(),
    };
  });

  /** The chosen issue, whose key is not in the URL of the page. */
  private readonly selectedIssueQuery = injectQuery(() => {
    const value = this.value() ?? '';
    return {
      queryKey: ISSUES_KEYS.issue(value),
      queryFn: () => lastValueFrom(this.issuesApiService.readOne(value)),
      enabled: !!value && !parseGitHubLink(value),
    };
  });

  protected readonly selected = computed<LinkOption | null>(() => {
    const value = this.value();
    if (!value) {
      return null;
    }
    const issue = this.selectedIssueQuery.data();
    return issue
      ? issueOption(issue)
      : { value, label: parseGitHubLink(value)?.label ?? value };
  });

  protected readonly options = computed<LinkOption[]>(() => {
    const github = this.github();
    if (github) {
      return [{ value: github.url, label: github.label }];
    }
    return (this.issuesQuery.data()?.data ?? []).map(issueOption);
  });
}
