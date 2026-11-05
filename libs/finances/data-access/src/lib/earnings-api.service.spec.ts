import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { firstValueFrom } from 'rxjs';
import { EarningsApiService } from './earnings-api.service';

const BASE = 'https://api.cycrilabs.com/api/business';

describe('EarningsApiService', () => {
  let httpController: HttpTestingController;
  let service: EarningsApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpTesting()],
    });

    httpController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(EarningsApiService);
  });

  afterEach(() => {
    httpController.verify();
  });

  it('should fetch the calendar of a range and scope', async () => {
    const response = { events: [] };

    const result = firstValueFrom(
      service.calendar('2026-07-26', '2027-01-26', 'WATCHED')
    );

    httpController
      .expectOne({
        method: 'GET',
        url: `${BASE}/query/accounting/earnings?from=2026-07-26&scope=WATCHED&to=2027-01-26`,
      })
      .flush(response);

    expect(await result).toEqual(response);
  });

  it('should fetch the calendar with the defaults of the backend', async () => {
    const result = firstValueFrom(service.calendar());

    httpController
      .expectOne({
        method: 'GET',
        url: `${BASE}/query/accounting/earnings`,
      })
      .flush({});

    expect(await result).toEqual({});
  });

  it('should fetch the sync status', async () => {
    const response = { status: 'RUNNING' };

    const result = firstValueFrom(service.syncStatus());

    httpController
      .expectOne({
        method: 'GET',
        url: `${BASE}/query/accounting/earnings/sync`,
      })
      .flush(response);

    expect(await result).toEqual(response);
  });

  it('should return null if no sync was started', async () => {
    const result = firstValueFrom(service.syncStatus());

    httpController
      .expectOne({
        method: 'GET',
        url: `${BASE}/query/accounting/earnings/sync`,
      })
      .flush(null, { status: 404, statusText: 'Not Found' });

    expect(await result).toBeNull();
  });

  it('should fail if the sync status could not be read', async () => {
    const result = firstValueFrom(service.syncStatus());

    httpController
      .expectOne({
        method: 'GET',
        url: `${BASE}/query/accounting/earnings/sync`,
      })
      .flush(null, { status: 500, statusText: 'Server Error' });

    await expect(result).rejects.toBeDefined();
  });

  it('should start a sync', async () => {
    const response = { data: { status: 'RUNNING' } };

    const result = firstValueFrom(service.sync(true));

    const request = httpController.expectOne({
      method: 'POST',
      url: `${BASE}/command/accounting/earnings/sync`,
    });
    expect(request.request.body.data).toEqual({ force: true });
    request.flush(response);

    expect(await result).toEqual(response.data);
  });

  it('should not force a sync by default', async () => {
    const result = firstValueFrom(service.sync());

    const request = httpController.expectOne({
      method: 'POST',
      url: `${BASE}/command/accounting/earnings/sync`,
    });
    expect(request.request.body.data).toEqual({ force: false });
    request.flush({ data: {} });

    expect(await result).toEqual({});
  });
});
