import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { firstValueFrom } from 'rxjs';
import { ProjectKanbanBoardsApiService } from './project-kanban-boards-api.service';

describe('ProjectKanbanBoardsApiService', () => {
  let service: ProjectKanbanBoardsApiService;
  let httpController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpTesting()],
    });

    httpController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(ProjectKanbanBoardsApiService);
  });

  afterEach(() => {
    httpController.verify();
  });

  it('should create a kanban board', async () => {
    const response = { data: { id: 'board-1' } };
    const payload = {
      data: {
        name: 'Team board',
        workflowId: 'workflow-1',
        swimlanes: [{ name: 'Bugs', filterString: 'type:BUG', position: 0 }],
      },
      metadata: {},
    };

    const result$ = service.create('my-project', payload);
    const result = firstValueFrom(result$);

    const req = httpController.expectOne({
      method: 'POST',
      url: `https://api.cycrilabs.com/api/business/command/projects/my-project/kanban-boards`,
    });
    expect(req.request.body).toEqual(payload);
    req.flush(response);

    expect(await result).toEqual(response.data);
  });

  it('should fetch kanban boards', async () => {
    const response = { data: [], count: 0 };

    const result$ = service.read('my-project', { $skip: 0, $top: 10 });
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/projects/my-project/kanban-boards?$skip=0&$top=10`,
      })
      .flush(response);

    expect(await result).toEqual(response);
  });

  it('should fetch a single kanban board', async () => {
    const response = { id: 'board-1' };

    const result$ = service.readOne('my-project', 'board-1');
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/projects/my-project/kanban-boards/board-1`,
      })
      .flush(response);

    expect(await result).toEqual(response);
  });

  it('should fetch the issues of a kanban board', async () => {
    const response = {
      swimlanes: [
        {
          swimlaneId: null,
          name: null,
          states: [{ workflowStateId: 'state-1', issues: [] }],
        },
      ],
    };

    const result$ = service.readIssues('my-project', 'board-1');
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/projects/my-project/kanban-boards/board-1/issues`,
      })
      .flush(response);

    expect(await result).toEqual(response);
  });

  it('should update a kanban board', async () => {
    const payload = {
      data: {
        name: 'Renamed board',
        columnSettings: [{ stateId: 'state-1', wipLimit: 3 }],
        swimlanes: [
          { id: 'lane-1', name: 'Bugs', filterString: 'type:BUG' },
          { name: 'High', filterString: 'priority:HIGH' },
        ],
      },
      metadata: {},
    };

    const result$ = service.update('my-project', 'board-1', payload);
    const result = firstValueFrom(result$);

    const req = httpController.expectOne({
      method: 'POST',
      url: `https://api.cycrilabs.com/api/business/command/projects/my-project/kanban-boards/board-1`,
    });
    expect(req.request.body).toEqual(payload);
    req.flush(null);

    expect(await result).toBeNull();
  });

  it('should delete a kanban board', async () => {
    const result$ = service.delete('my-project', 'board-1');
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'DELETE',
        url: `https://api.cycrilabs.com/api/business/command/projects/my-project/kanban-boards/board-1`,
      })
      .flush(null);

    expect(await result).toBeNull();
  });
});
