import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { firstValueFrom } from 'rxjs';
import { ProjectMilestonesApiService } from './project-milestones-api.service';

describe('ProjectMilestonesApiService', () => {
  let service: ProjectMilestonesApiService;
  let httpController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpTesting()],
    });

    httpController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(ProjectMilestonesApiService);
  });

  afterEach(() => {
    httpController.verify();
  });

  it('should create a milestone', async () => {
    const response = { data: {} };

    const result$ = service.create('my-project', {
      data: {
        version: '1.0',
        description: null,
        startDate: null,
        dueDate: null,
      },
      metadata: {},
    });
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'POST',
        url: `https://api.cycrilabs.com/api/business/command/projects/my-project/milestones`,
      })
      .flush(response);

    expect(await result).toEqual(response.data);
  });

  it('should fetch milestones', async () => {
    const response = {};

    const result$ = service.read('my-project', { $skip: 0, $top: 10 });
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/projects/my-project/milestones?$skip=0&$top=10`,
      })
      .flush(response);

    expect(await result).toBeDefined();
  });

  it('should fetch a single milestone', async () => {
    const response = {};

    const result$ = service.readOne('my-project', 'MILE-001');
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/projects/my-project/milestones/MILE-001`,
      })
      .flush(response);

    expect(await result).toEqual(response);
  });

  it('should update a milestone', async () => {
    const result$ = service.update('my-project', 'MILE-001', {
      data: { version: '1.1' },
      metadata: {},
    });
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'POST',
        url: `https://api.cycrilabs.com/api/business/command/projects/my-project/milestones/MILE-001`,
      })
      .flush(null);

    expect(await result).toBeNull();
  });

  it('should delete a milestone', async () => {
    const result$ = service.delete('my-project', 'MILE-001');
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'DELETE',
        url: `https://api.cycrilabs.com/api/business/command/projects/my-project/milestones/MILE-001`,
      })
      .flush(null);

    expect(await result).toBeNull();
  });
});
