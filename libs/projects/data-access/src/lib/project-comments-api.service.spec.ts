import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { firstValueFrom } from 'rxjs';
import { ProjectCommentsApiService } from './project-comments-api.service';

describe('ProjectCommentsApiService', () => {
  let service: ProjectCommentsApiService;
  let httpController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpTesting()],
    });

    httpController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(ProjectCommentsApiService);
  });

  afterEach(() => {
    httpController.verify();
  });

  it('should fetch the comments related to the project', async () => {
    const response = { data: [], meta: {} };

    const result$ = service.read('my-project', {
      $top: 5,
      $sort: ['created,desc'],
    });
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/comments?$sort=created,desc&$top=5&relatedEntityBusinessIdentifier=my-project&relatedEntityBusinessType=PROJECT`,
      })
      .flush(response);

    expect(await result).toEqual(response);
  });
});
