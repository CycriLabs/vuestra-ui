import { TestBed } from '@angular/core/testing';
import { IssueDto, ProjectDto } from '@vuestra/projects/api';
import {
  IssuesApiService,
  ProjectsApiService,
} from '@vuestra/projects/data-access';
import { of, throwError } from 'rxjs';
import { combineSearches } from './entity-search';
import { SearchMode } from './search-mode';

describe('SearchMode', () => {
  const website = {
    id: 'p1',
    slug: 'website',
    title: 'Website',
  } as ProjectDto;
  const issue = {
    id: 'i1',
    businessId: 'WEB-12',
    title: 'Fix the header',
    project: website,
  } as IssueDto;
  let projects: { read: ReturnType<typeof vi.fn> };
  let issues: { read: ReturnType<typeof vi.fn> };

  function setup() {
    projects = { read: vi.fn(() => of({ data: [website], meta: {} })) };
    issues = { read: vi.fn(() => of({ data: [issue], meta: {} })) };
    TestBed.configureTestingModule({
      providers: [
        { provide: ProjectsApiService, useValue: projects },
        { provide: IssuesApiService, useValue: issues },
      ],
    });
    return TestBed.runInInjectionContext(() => new SearchMode());
  }

  it('searches projects and issues, at most 5 each', async () => {
    const mode = setup();

    const items = await mode.search({ query: 'web' });

    expect(projects.read).toHaveBeenCalledWith({ title: 'web', $top: 5 });
    expect(issues.read).toHaveBeenCalledWith({ search: 'web', $top: 5 });
    expect(items).toEqual([
      expect.objectContaining({
        title: 'Website',
        group: 'commandBar.groups.projects',
        url: '/projects/website',
      }),
      expect.objectContaining({
        title: 'Fix the header',
        description: 'WEB-12 · Website',
        group: 'commandBar.groups.issues',
        url: '/projects/website/issues/WEB-12',
      }),
    ]);
    expect(mode.minLength).toBe(2);
    expect(mode.debounceMs).toBe(250);
  });

  it('keeps the projects when the issue search fails', async () => {
    const mode = setup();
    issues.read.mockReturnValue(throwError(() => new Error('offline')));

    const items = await mode.search({ query: 'web' });

    expect(items.map(item => item.id)).toEqual(['project:p1']);
  });
});

describe('combineSearches', () => {
  it('fails when all searches fail', async () => {
    await expect(
      combineSearches([
        Promise.reject(new Error('a')),
        Promise.reject(new Error('b')),
      ])
    ).rejects.toThrow('a');
  });
});
