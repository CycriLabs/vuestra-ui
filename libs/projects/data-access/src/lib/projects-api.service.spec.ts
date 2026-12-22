import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { firstValueFrom } from 'rxjs';
import { ProjectsApiService } from './projects-api.service';

describe('ProjectsApiService', () => {
  let service: ProjectsApiService;
  let httpController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpTesting()],
    });

    httpController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(ProjectsApiService);
  });

  afterEach(() => {
    httpController.verify();
  });

  it('should create a project', async () => {
    const response = { data: null };

    const result$ = service.create({
      data: {
        project: {
          title: 'Test',
          description: null,
          state: 'ACTIVE',
          type: 'SOFTWARE',
        },
        identifierDefinition: { patternId: 'p1', pattern: 'TST-{0}' },
      },
      metadata: {},
    });
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'POST',
        url: `https://api.cycrilabs.com/api/business/command/projects`,
      })
      .flush(response);

    expect(await result).toEqual(response);
  });

  it('should fetch projects', async () => {
    const response = {};

    const result$ = service.read({ $skip: 0, $top: 10 });
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/projects?$skip=0&$top=10`,
      })
      .flush(response);

    expect(await result).toBeDefined();
  });

  it('should fetch a single project', async () => {
    const response = {};

    const result$ = service.readOne('my-project');
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/projects/my-project`,
      })
      .flush(response);

    expect(await result).toEqual(response);
  });

  it('should update a project', async () => {
    const response = { data: 'my-project' };

    const result$ = service.update('my-project', {
      data: { title: 'Updated' },
      metadata: {},
    });
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'POST',
        url: `https://api.cycrilabs.com/api/business/command/projects/my-project`,
      })
      .flush(response);

    expect(await result).toEqual(response);
  });

  it('should delete a project', async () => {
    const response = { data: 'my-project' };

    const result$ = service.delete('my-project');
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'DELETE',
        url: `https://api.cycrilabs.com/api/business/command/projects/my-project`,
      })
      .flush(response);

    expect(await result).toEqual(response);
  });

  it('should read and change the access of a project', async () => {
    const url = 'https://api.cycrilabs.com/api/business';
    const access = { visibility: 'PRIVATE', entries: [] };

    const read = firstValueFrom(service.readAccess('my-project'));
    httpController
      .expectOne({
        method: 'GET',
        url: `${url}/query/projects/my-project/access`,
      })
      .flush(access);
    expect(await read).toEqual(access);

    const update = firstValueFrom(
      service.updateAccess('my-project', { visibility: 'PRIVATE', entries: [] })
    );
    const updateRequest = httpController.expectOne({
      method: 'PUT',
      url: `${url}/command/projects/my-project/access`,
    });
    expect(updateRequest.request.body).toEqual(access);
    updateRequest.flush(access);
    await update;

    const owner = { ownerType: 'PERSON', ownerId: 'bob' } as const;
    const transfer = firstValueFrom(
      service.transferOwnership('my-project', owner)
    );
    const transferRequest = httpController.expectOne({
      method: 'PUT',
      url: `${url}/command/projects/my-project/access/owner`,
    });
    expect(transferRequest.request.body).toEqual(owner);
    transferRequest.flush(access);
    await transfer;
  });

  it('should fetch project assignees', async () => {
    const response = {};

    const result$ = service.getProjectAssignees('my-project');
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/projects/my-project/assignees`,
      })
      .flush(response);

    expect(await result).toBeDefined();
  });
});
