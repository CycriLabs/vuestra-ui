import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { firstValueFrom } from 'rxjs';
import { PostsApiService } from './posts-api.service';

describe('PostsApiService', () => {
  let httpController: HttpTestingController;
  let service: PostsApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpTesting()],
    });

    httpController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(PostsApiService);
  });

  afterEach(() => {
    httpController.verify();
  });

  it('should fetch posts', async () => {
    const response = {};

    const result$ = service.read({
      $skip: 0,
      $top: 100,
    });
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/blog/posts?$skip=0&$top=100`,
      })
      .flush(response);

    expect(await result).toEqual(response);
  });

  it('should fetch a post', async () => {
    const response = {};

    const result$ = service.readOne('123');
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/blog/posts/123`,
      })
      .flush(response);

    expect(await result).toBeDefined();
  });
});
