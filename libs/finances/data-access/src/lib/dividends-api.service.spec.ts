import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { firstValueFrom } from 'rxjs';
import { DividendsApiService } from './dividends-api.service';

describe('DividendsApiService', () => {
  let httpController: HttpTestingController;
  let service: DividendsApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpTesting()],
    });

    httpController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(DividendsApiService);
  });

  afterEach(() => {
    httpController.verify();
  });

  it('should fetch the sync status', async () => {
    const response = { status: 'RUNNING' };

    const result = firstValueFrom(service.syncStatus());

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/accounting/dividends/sync`,
      })
      .flush(response);

    expect(await result).toEqual(response);
  });

  it('should return null if no sync was started', async () => {
    const result = firstValueFrom(service.syncStatus());

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/accounting/dividends/sync`,
      })
      .flush(null, { status: 404, statusText: 'Not Found' });

    expect(await result).toBeNull();
  });

  it('should start a sync', async () => {
    const response = { data: { status: 'RUNNING' } };

    const result = firstValueFrom(service.sync(true));

    const request = httpController.expectOne({
      method: 'POST',
      url: `https://api.cycrilabs.com/api/business/command/accounting/dividends/sync`,
    });
    expect(request.request.body.data).toEqual({ force: true });
    request.flush(response);

    expect(await result).toEqual(response.data);
  });

  it('should not force a sync by default', async () => {
    const result = firstValueFrom(service.sync());

    const request = httpController.expectOne({
      method: 'POST',
      url: `https://api.cycrilabs.com/api/business/command/accounting/dividends/sync`,
    });
    expect(request.request.body.data).toEqual({ force: false });
    request.flush({ data: {} });

    expect(await result).toEqual({});
  });
});
