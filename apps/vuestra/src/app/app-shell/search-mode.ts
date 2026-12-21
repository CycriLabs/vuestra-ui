import { inject } from '@angular/core';
import {
  COMMAND_MODE,
  CommandItem,
  CommandMode,
  CommandQuery,
} from '@vuestra/components/command-bar';
import {
  IssuesApiService,
  ProjectsApiService,
} from '@vuestra/projects/data-access';
import { firstValueFrom } from 'rxjs';

/** Results per group of the backend modes. */
export const ENTITY_SEARCH_LIMIT = 5;
/** Backend modes wait longer for typing to pause than the browser ones. */
export const ENTITY_SEARCH_DEBOUNCE_MS = 250;

/**
 * Combines the results of searches that run in parallel, in their order; a
 * failed search is left out, unless all fail.
 */
export async function combineSearches(
  searches: Promise<CommandItem[]>[]
): Promise<CommandItem[]> {
  const results = await Promise.allSettled(searches);
  const failed = results.filter(result => result.status === 'rejected');
  if (results.length && failed.length === results.length) {
    throw failed[0].reason;
  }
  return results.flatMap(result =>
    result.status === 'fulfilled' ? result.value : []
  );
}

/** The `#` mode: projects by title and issues by title or key. */
export class SearchMode implements CommandMode {
  private readonly projects = inject(ProjectsApiService);
  private readonly issues = inject(IssuesApiService);

  readonly prefix = COMMAND_MODE.search;
  readonly label = 'commandBar.modes.search.label';
  readonly description = 'commandBar.modes.search.description';
  readonly placeholder = 'commandBar.modes.search.placeholder';
  readonly icon = 'search';
  readonly minLength = 2;
  readonly debounceMs = ENTITY_SEARCH_DEBOUNCE_MS;

  search({ query }: CommandQuery): Promise<CommandItem[]> {
    return combineSearches([
      this.searchProjects(query),
      this.searchIssues(query),
    ]);
  }

  private async searchProjects(query: string): Promise<CommandItem[]> {
    const { data } = await firstValueFrom(
      this.projects.read({ title: query, $top: ENTITY_SEARCH_LIMIT })
    );
    return data.map(project => ({
      id: `project:${project.id}`,
      title: project.title,
      description: project.slug,
      group: 'commandBar.groups.projects',
      icon: 'folder',
      url: `/projects/${project.slug}`,
    }));
  }

  private async searchIssues(query: string): Promise<CommandItem[]> {
    const { data } = await firstValueFrom(
      this.issues.read({ search: query, $top: ENTITY_SEARCH_LIMIT })
    );
    return data.map(issue => ({
      id: `issue:${issue.id}`,
      title: issue.title,
      description: `${issue.businessId} · ${issue.project.title}`,
      group: 'commandBar.groups.issues',
      icon: 'task_alt',
      url: `/projects/${issue.project.slug}/issues/${issue.businessId}`,
    }));
  }
}
