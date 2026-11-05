import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { SprintCompletionDto, SprintDto } from '@vuestra/projects/api';
import { firstValueFrom } from 'rxjs';
import {
  PROJECT_SPRINTS_KEYS,
  ProjectSprintsApiService,
} from './project-sprints-api.service';

const API = 'https://api.cycrilabs.com/api/business';

const SPRINT: SprintDto = {
  id: 'sprint-1',
  name: 'Sprint 1',
  goal: 'Ship the backlog',
  startDate: '2026-10-26',
  endDate: '2026-11-06',
  state: 'ACTIVE',
  projectId: 'project-1',
  creator: 'alice',
  created: '2026-10-24T10:00:00',
  updated: '2026-10-24T10:00:00',
};

describe('ProjectSprintsApiService', () => {
  let service: ProjectSprintsApiService;
  let httpController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpTesting()],
    });

    httpController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(ProjectSprintsApiService);
  });

  afterEach(() => {
    httpController.verify();
  });

  it('should nest the sprint keys in the project keys', () => {
    expect(PROJECT_SPRINTS_KEYS.sprint('my-project', 'sprint-1')).toEqual([
      ...PROJECT_SPRINTS_KEYS.sprints('my-project'),
      'sprint-1',
    ]);
  });

  it('should create a sprint', async () => {
    const payload = {
      data: { name: 'Sprint 1', goal: 'Ship the backlog' },
      metadata: {},
    };

    const result = firstValueFrom(service.create('my-project', payload));

    const req = httpController.expectOne({
      method: 'POST',
      url: `${API}/command/projects/my-project/sprints`,
    });
    expect(req.request.body).toEqual(payload);
    req.flush({ data: SPRINT });

    expect(await result).toEqual(SPRINT);
  });

  it('should fetch the sprints in the given states', async () => {
    const response = {
      data: [SPRINT],
      meta: { count: 1, filterCount: 1, totalCount: 1 },
    };

    const result = firstValueFrom(
      service.read('my-project', { state: ['PLANNED', 'ACTIVE'] })
    );

    httpController
      .expectOne({
        method: 'GET',
        url: `${API}/query/projects/my-project/sprints?state=PLANNED&state=ACTIVE`,
      })
      .flush(response);

    expect(await result).toEqual(response);
  });

  it('should fetch a sprint', async () => {
    const result = firstValueFrom(service.readOne('my-project', 'sprint-1'));

    httpController
      .expectOne({
        method: 'GET',
        url: `${API}/query/projects/my-project/sprints/sprint-1`,
      })
      .flush(SPRINT);

    expect(await result).toEqual(SPRINT);
  });

  it('should update a sprint', async () => {
    const payload = { data: { name: 'Sprint 1b', goal: '' }, metadata: {} };

    const result = firstValueFrom(
      service.update('my-project', 'sprint-1', payload)
    );

    const req = httpController.expectOne({
      method: 'POST',
      url: `${API}/command/projects/my-project/sprints/sprint-1`,
    });
    expect(req.request.body).toEqual(payload);
    req.flush(null);

    expect(await result).toBeNull();
  });

  it('should delete a sprint', async () => {
    const result = firstValueFrom(service.delete('my-project', 'sprint-1'));

    httpController
      .expectOne({
        method: 'DELETE',
        url: `${API}/command/projects/my-project/sprints/sprint-1`,
      })
      .flush(null);

    expect(await result).toBeNull();
  });

  it('should start a sprint', async () => {
    const payload = {
      data: { startDate: '2026-10-26', endDate: '2026-11-06' },
      metadata: {},
    };

    const result = firstValueFrom(
      service.start('my-project', 'sprint-1', payload)
    );

    const req = httpController.expectOne({
      method: 'POST',
      url: `${API}/command/projects/my-project/sprints/sprint-1/start`,
    });
    expect(req.request.body).toEqual(payload);
    req.flush({ data: SPRINT });

    expect(await result).toEqual(SPRINT);
  });

  it('should complete a sprint', async () => {
    const completion: SprintCompletionDto = {
      sprint: { ...SPRINT, state: 'COMPLETED' },
      doneIssues: 3,
      doneEstimation: 480,
      movedIssues: 1,
      movedEstimation: 60,
      targetSprintId: 'sprint-2',
    };
    const payload = { data: { targetSprintId: 'sprint-2' }, metadata: {} };

    const result = firstValueFrom(
      service.complete('my-project', 'sprint-1', payload)
    );

    const req = httpController.expectOne({
      method: 'POST',
      url: `${API}/command/projects/my-project/sprints/sprint-1/complete`,
    });
    expect(req.request.body).toEqual(payload);
    req.flush({ data: completion });

    expect(await result).toEqual(completion);
  });
});
