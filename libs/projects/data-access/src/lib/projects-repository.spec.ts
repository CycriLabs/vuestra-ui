import { TestBed } from '@angular/core/testing';
import { QueryClient } from '@vuestra/core/http';
import {
  expectRequest,
  provideHttpTesting,
  settleQueries,
} from '@vuestra/core/http/testing';
import { UpdateProjectDto } from '@vuestra/projects/api';
import { ProjectsRepository } from './projects-repository';
import { WORKFLOWS_KEYS } from './workflows-api.service';

describe('ProjectsRepository', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpTesting()] });
  });

  /** Updates the project and returns whether the list of workflows is outdated. */
  async function updateProject(payload: UpdateProjectDto) {
    const queryClient = TestBed.inject(QueryClient);
    const key = WORKFLOWS_KEYS.criteria({});
    queryClient.setQueryData(key, { data: [] });
    const options = TestBed.inject(ProjectsRepository).updateProject();
    const update = queryClient
      .getMutationCache()
      .build(queryClient, options)
      .execute({ projectSlug: 'website', payload });
    (
      await expectRequest(
        'https://api.cycrilabs.com/api/business/command/projects/website'
      )
    ).flush({ data: {}, metadata: {} });
    await update;
    await settleQueries();
    return queryClient.getQueryState(key)?.isInvalidated;
  }

  it('should reload the workflows after attaching one', async () => {
    expect(await updateProject({ workflowId: 'w1' })).toBe(true);
  });

  it('should keep the workflows after other changes of a project', async () => {
    expect(await updateProject({ title: 'Website' })).toBe(false);
  });
});
