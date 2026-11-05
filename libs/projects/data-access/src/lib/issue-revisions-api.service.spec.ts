import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { firstValueFrom } from 'rxjs';
import { IssueRevisionsApiService } from './issue-revisions-api.service';

describe('IssueRevisionsApiService', () => {
  let service: IssueRevisionsApiService;
  let httpController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpTesting()],
    });

    httpController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(IssueRevisionsApiService);
  });

  afterEach(() => {
    httpController.verify();
  });

  it('should fetch issue revisions', async () => {
    const response = {};

    const result$ = service.read('my-project', 'ISSUE-001', {
      $skip: 0,
      $top: 10,
    });
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/projects/my-project/issues/ISSUE-001/revisions?$skip=0&$top=10`,
      })
      .flush(response);

    expect(await result).toBeDefined();
  });
});
