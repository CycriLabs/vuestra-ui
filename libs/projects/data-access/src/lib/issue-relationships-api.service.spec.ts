import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { firstValueFrom } from 'rxjs';
import { IssueRelationshipsApiService } from './issue-relationships-api.service';

describe('IssueRelationshipsApiService', () => {
  let service: IssueRelationshipsApiService;
  let httpController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpTesting()],
    });

    httpController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(IssueRelationshipsApiService);
  });

  afterEach(() => {
    httpController.verify();
  });

  it('should create a relationship', async () => {
    const response = { data: {} };

    const result$ = service.create('my-project', 'ISSUE-001', {
      data: { type: 'BLOCKS', targetIssueId: 'ISSUE-002' },
      metadata: {},
    });
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'POST',
        url: `https://api.cycrilabs.com/api/business/command/projects/my-project/issues/ISSUE-001/relationships/create`,
      })
      .flush(response);

    expect(await result).toEqual(response.data);
  });

  it('should fetch relationships', async () => {
    const response = {};

    const result$ = service.read('my-project', 'ISSUE-001', {
      $skip: 0,
      $top: 10,
    });
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/projects/my-project/issues/ISSUE-001/relationships?$skip=0&$top=10`,
      })
      .flush(response);

    expect(await result).toBeDefined();
  });

  it('should remove a relationship', async () => {
    const response = { data: 'rel-123' };

    const result$ = service.remove('my-project', 'ISSUE-001', {
      data: { relationshipId: 'rel-123' },
      metadata: {},
    });
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'POST',
        url: `https://api.cycrilabs.com/api/business/command/projects/my-project/issues/ISSUE-001/relationships/remove`,
      })
      .flush(response);

    expect(await result).toEqual(response.data);
  });
});
