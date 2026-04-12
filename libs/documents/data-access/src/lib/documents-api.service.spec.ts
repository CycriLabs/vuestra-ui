import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@eam-js/core/http/testing';
import { firstValueFrom } from 'rxjs';
import { DocumentsApiService } from './documents-api.service';

describe('DocumentsApiService', () => {
  let httpController: HttpTestingController;
  let service: DocumentsApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpTesting()],
    });

    httpController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(DocumentsApiService);
  });

  afterEach(() => {
    httpController.verify();
  });

  it('should fetch attachments', async () => {
    const response = {};

    const result$ = service.read({
      businessIdentifier: 'test',
      businessModule: 'test',
      businessType: 'test',
    });
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/attachments?businessIdentifier=test&businessModule=test&businessType=test`,
      })
      .flush(response);

    expect(await result).toEqual(response);
  });

  it('should download an attachment', async () => {
    const response = new Blob(['test content'], {
      type: 'application/octet-stream',
    });

    const result$ = service.download('123');
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/attachments/123/download`,
      })
      .flush(response);

    expect(await result).toBeDefined();
  });

  it('should upload an attachment', async () => {
    const response = {
      data: {},
    };

    const payload = new FormData();
    payload.append(
      'file',
      new Blob(['test'], { type: 'text/plain' }),
      'test.txt'
    );

    const result$ = service.upload(payload);
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'POST',
        url: `https://api.cycrilabs.com/api/business/command/documents/upload`,
      })
      .flush(response);

    expect(await result).toBe(response.data);
  });
});
