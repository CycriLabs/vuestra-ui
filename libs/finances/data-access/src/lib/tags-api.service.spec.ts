import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { firstValueFrom } from 'rxjs';
import { TagsApiService } from './tags-api.service';

describe('TagsApiService', () => {
  let httpController: HttpTestingController;
  let service: TagsApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpTesting()],
    });

    httpController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(TagsApiService);
  });

  afterEach(() => {
    httpController.verify();
  });

  it('should create tags', async () => {
    const response = { data: {} };

    const result$ = service.create({} as any);
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'POST',
        url: `https://api.cycrilabs.com/api/business/command/accounting/tags`,
      })
      .flush(response);

    expect(await result).toEqual(response.data);
  });

  it('should fetch tags', async () => {
    const response = {};

    const result$ = service.read({ $skip: 0, $top: 10 });
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/accounting/tags?$skip=0&$top=10`,
      })
      .flush(response);

    expect(await result).toBeDefined();
  });

  it('should update a tag', async () => {
    const response = {};

    const result$ = service.update('123', {} as any);
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'PATCH',
        url: `https://api.cycrilabs.com/api/business/command/accounting/tags/123`,
      })
      .flush(response);

    expect(await result).toEqual(response);
  });

  it('should fetch the tags of an entry', async () => {
    const response = {};

    const result$ = service.readEntryTags('entry');
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/accounting/entries/entry/tags`,
      })
      .flush(response);

    expect(await result).toBeDefined();
  });

  it('should add a tag to an entry', async () => {
    const response = {};

    const result$ = service.addEntryTag('entry', {} as any);
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'POST',
        url: `https://api.cycrilabs.com/api/business/command/accounting/entries/entry/tags`,
      })
      .flush(response);

    expect(await result).toEqual(response);
  });

  it('should remove a tag from an entry', async () => {
    const response = {};

    const result$ = service.removeEntryTag('entry', 'tag', {} as any);
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'POST',
        url: `https://api.cycrilabs.com/api/business/command/accounting/entries/entry/tags/tag/delete`,
      })
      .flush(response);

    expect(await result).toEqual(response);
  });
});
