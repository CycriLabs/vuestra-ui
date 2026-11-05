import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { firstValueFrom } from 'rxjs';
import { PostCommentsApiService } from './post-comments-api.service';

describe('PostCommentsApiService', () => {
  let httpController: HttpTestingController;
  let service: PostCommentsApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpTesting()],
    });

    httpController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(PostCommentsApiService);
  });

  afterEach(() => {
    httpController.verify();
  });

  it('should fetch post comments', async () => {
    const response = {};

    const result$ = service.read('test', {
      $skip: 1,
      $top: 10,
    });
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/blog/posts/test/comments?$skip=1&$top=10`,
      })
      .flush(response);

    expect(await result).toEqual(response);
  });

  it('should create a new post comment', async () => {
    const response = {
      data: {},
    };

    const result$ = service.create('test', {} as any);
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'POST',
        url: `https://api.cycrilabs.com/api/business/command/blog/posts/test/comments`,
      })
      .flush(response);

    expect(await result).toBe(response.data);
  });
});
