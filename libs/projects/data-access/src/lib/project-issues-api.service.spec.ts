import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { firstValueFrom } from 'rxjs';
import { ProjectIssuesApiService } from './project-issues-api.service';

describe('ProjectIssuesApiService', () => {
  let service: ProjectIssuesApiService;
  let httpController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpTesting()],
    });

    httpController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(ProjectIssuesApiService);
  });

  afterEach(() => {
    httpController.verify();
  });

  it('should create an issue', async () => {
    const response = { data: {} };

    const result$ = service.create('my-project', {
      data: { title: 'Fix bug', type: 'BUG', priority: 'HIGH' },
      metadata: {},
    });
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'POST',
        url: `https://api.cycrilabs.com/api/business/command/projects/my-project/issues`,
      })
      .flush(response);

    expect(await result).toEqual(response.data);
  });

  it('should fetch issues', async () => {
    const response = {};

    const result$ = service.read('my-project', { $skip: 0, $top: 10 });
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/projects/my-project/issues?$skip=0&$top=10`,
      })
      .flush(response);

    expect(await result).toBeDefined();
  });

  it('should fetch the open issues of sprints and the backlog by rank', async () => {
    const result$ = service.read('my-project', {
      sprint: ['sprint-1', 'sprint-2'],
      backlog: true,
      category: ['TODO', 'IN_PROGRESS'],
      $sort: ['rank,asc'],
    });
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/projects/my-project/issues?$sort=rank,asc&backlog=true&category=TODO&category=IN_PROGRESS&sprint=sprint-1&sprint=sprint-2`,
      })
      .flush({ data: [], meta: { count: 0, filterCount: 0, totalCount: 0 } });

    expect((await result).data).toEqual([]);
  });

  it('should fetch a single issue', async () => {
    const response = {};

    const result$ = service.readOne('my-project', 'ISSUE-001');
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/projects/my-project/issues/ISSUE-001`,
      })
      .flush(response);

    expect(await result).toEqual(response);
  });

  it('should update an issue', async () => {
    const result$ = service.update('my-project', 'ISSUE-001', {
      data: { title: 'Updated title' },
      metadata: {},
    });
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'POST',
        url: `https://api.cycrilabs.com/api/business/command/projects/my-project/issues/ISSUE-001`,
      })
      .flush(null);

    expect(await result).toBeNull();
  });

  it('should delete an issue', async () => {
    const result$ = service.delete('my-project', 'ISSUE-001');
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'DELETE',
        url: `https://api.cycrilabs.com/api/business/command/projects/my-project/issues/ISSUE-001`,
      })
      .flush(null);

    expect(await result).toBeNull();
  });

  it('should rank an issue', async () => {
    const payload = { data: { before: 'ISSUE-002' }, metadata: {} };

    const result$ = service.rank('my-project', 'ISSUE-001', payload);
    const result = firstValueFrom(result$);

    const req = httpController.expectOne({
      method: 'POST',
      url: `https://api.cycrilabs.com/api/business/command/projects/my-project/issues/ISSUE-001/rank`,
    });
    expect(req.request.body).toEqual(payload);
    req.flush(null);

    expect(await result).toBeNull();
  });
});
