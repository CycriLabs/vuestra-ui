import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { firstValueFrom } from 'rxjs';
import { IssueCommentsApiService } from './issue-comments-api.service';

describe('IssueCommentsApiService', () => {
  let service: IssueCommentsApiService;
  let httpController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpTesting()],
    });

    httpController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(IssueCommentsApiService);
  });

  afterEach(() => {
    httpController.verify();
  });

  it('should create a comment', async () => {
    const response = { data: {} };

    const result$ = service.create('my-project', 'ISSUE-001', {
      data: {
        businessType: 'issue',
        businessIdentifier: 'ISSUE-001',
        content: 'Hello',
      },
      metadata: {},
    });
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'POST',
        url: `https://api.cycrilabs.com/api/business/command/projects/my-project/issues/ISSUE-001/comments`,
      })
      .flush(response);

    expect(await result).toEqual(response.data);
  });

  it('should fetch comments', async () => {
    const response = {};

    const result$ = service.read('my-project', 'ISSUE-001', {
      $skip: 0,
      $top: 10,
    });
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/projects/my-project/issues/ISSUE-001/comments?$skip=0&$top=10`,
      })
      .flush(response);

    expect(await result).toBeDefined();
  });
});
