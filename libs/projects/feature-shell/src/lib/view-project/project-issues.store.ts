import { inject } from '@angular/core';
import { injectQuery, QueryClient } from '@eam-js/core/http';
import {
  PROJECT_ISSUES_KEYS,
  ProjectIssuesApiService,
} from '@eam-js/projects/data-access';
import { injectParams } from '@eam-js/utilities/inject';
import { lastValueFrom } from 'rxjs';
import { PATH_PARAM_PROJECT_SLUG } from '../routes';

export class ProjectIssuesStore {
  private readonly queryClient = inject(QueryClient);
  private readonly projectIssuesApiService = inject(ProjectIssuesApiService);

  private readonly projectSlug = injectParams(PATH_PARAM_PROJECT_SLUG);

  readonly issues = injectQuery(() => ({
    queryKey: PROJECT_ISSUES_KEYS.issues(this.projectSlug()!),
    queryFn: () =>
      lastValueFrom(
        this.projectIssuesApiService.read(this.projectSlug()!, {
          $top: 5,
          sort: ['created', 'DESC'],
        })
      ),
  }));

  refetchIssues() {
    this.queryClient.invalidateQueries({
      queryKey: PROJECT_ISSUES_KEYS.issues(this.projectSlug()!),
    });
  }
}
