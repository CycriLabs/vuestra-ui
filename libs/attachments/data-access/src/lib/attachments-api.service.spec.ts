import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { firstValueFrom } from 'rxjs';
import { AttachmentsApiService } from './attachments-api.service';

describe('AttachmentsApiService', () => {
  let httpController: HttpTestingController;
  let service: AttachmentsApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpTesting()],
    });

    httpController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(AttachmentsApiService);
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
});
