import { inject, Service } from '@angular/core';
import { CommandItem, CommandQuery } from '@vuestra/components/command-bar';
import {
  IssuesApiService,
  ProjectsApiService,
} from '@vuestra/projects/data-access';
import { firstValueFrom } from 'rxjs';
import { combineSearches, ENTITY_SEARCH_LIMIT } from './entity-search';

/** Finds projects by title and issues by title or key. */
@Service()
export class ProjectsSearch {
  private readonly projects = inject(ProjectsApiService);
  private readonly issues = inject(IssuesApiService);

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
