import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { firstValueFrom } from 'rxjs';
import { DeskAnalyticsApiService } from './desk-analytics-api.service';

const API = 'https://api.cycrilabs.com/api';
const BASE = `${API}/business/query/organizations/o-1/desk-analytics`;

describe('DeskAnalyticsApiService', () => {
  let httpController: HttpTestingController;
  let service: DeskAnalyticsApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpTesting()] });
    httpController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(DeskAnalyticsApiService);
  });

  afterEach(() => httpController.verify());

  it('should read the occupancy of a range', async () => {
    const result = firstValueFrom(
      service.occupancy('o-1', { from: '2026-11-01', to: '2026-11-30' })
    );

    httpController
      .expectOne({
        method: 'GET',
        url: `${BASE}/occupancy?from=2026-11-01&to=2026-11-30`,
      })
      .flush({ bookingsToday: 3 });

    expect((await result).bookingsToday).toBe(3);
  });

  it('should filter by floor plan', async () => {
    const result = firstValueFrom(
      service.presence('o-1', {
        from: '2026-11-01',
        to: '2026-11-07',
        floorPlan: 'fp-1',
      })
    );

    httpController
      .expectOne({
        method: 'GET',
        url: `${BASE}/presence?floorPlan=fp-1&from=2026-11-01&to=2026-11-07`,
      })
      .flush({ persons: [] });

    expect((await result).persons).toEqual([]);
  });

  it('should export the occupancy and the presence report as CSV', async () => {
    const request = { from: '2026-11-01', to: '2026-11-07' };
    const occupancy = firstValueFrom(service.exportOccupancy('o-1', request));
    const presence = firstValueFrom(service.exportPresence('o-1', request));

    const occupancyRequest = httpController.expectOne(
      `${BASE}/occupancy/export?from=2026-11-01&to=2026-11-07`
    );
    expect(occupancyRequest.request.responseType).toBe('blob');
    occupancyRequest.flush(new Blob(['a']));
    httpController
      .expectOne(`${BASE}/presence/export?from=2026-11-01&to=2026-11-07`)
      .flush(new Blob(['b']));

    expect(await occupancy).toBeInstanceOf(Blob);
    expect(await presence).toBeInstanceOf(Blob);
  });
});
