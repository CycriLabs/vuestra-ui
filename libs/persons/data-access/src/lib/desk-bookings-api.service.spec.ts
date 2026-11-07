import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { firstValueFrom } from 'rxjs';
import { DeskBookingsApiService } from './desk-bookings-api.service';

const API = 'https://api.cycrilabs.com/api/business';

describe('DeskBookingsApiService', () => {
  let httpController: HttpTestingController;
  let service: DeskBookingsApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpTesting()] });
    httpController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(DeskBookingsApiService);
  });

  afterEach(() => httpController.verify());

  it('should read the availability of a floor plan on a date', async () => {
    const response = { date: '2026-10-20', bookingWindowDays: 14, desks: [] };
    const result = firstValueFrom(
      service.availability('org-1', 'plan-1', '2026-10-20')
    );

    httpController
      .expectOne({
        method: 'GET',
        url: `${API}/query/organizations/org-1/floor-plans/plan-1/availability?date=2026-10-20`,
      })
      .flush(response);

    expect(await result).toEqual(response);
  });

  it('should read the availability for another person', async () => {
    const result = firstValueFrom(
      service.availability('org-1', 'plan-1', '2026-10-20', 'person-2')
    );

    httpController
      .expectOne({
        method: 'GET',
        url: `${API}/query/organizations/org-1/floor-plans/plan-1/availability?date=2026-10-20&personId=person-2`,
      })
      .flush({ desks: [] });

    expect(await result).toEqual({ desks: [] });
  });

  it('should search free desks with property filters', async () => {
    const desks = [{ deskId: 'desk-1', number: 'A-1' }];
    const result = firstValueFrom(
      service.freeDesks('org-1', {
        date: '2026-10-20',
        slot: 'MORNING',
        filters: { monitor: 'true', size: '24..' },
      })
    );

    const request = httpController.expectOne(
      req =>
        req.method === 'GET' &&
        req.url === `${API}/query/organizations/org-1/free-desks`
    );
    expect(request.request.params.get('date')).toBe('2026-10-20');
    expect(request.request.params.get('slot')).toBe('MORNING');
    expect(request.request.params.get('prop.monitor')).toBe('true');
    expect(request.request.params.get('prop.size')).toBe('24..');
    expect(request.request.params.has('personId')).toBe(false);
    request.flush(desks);

    expect(await result).toEqual(desks);
  });

  it('should book a desk', async () => {
    const payload = {
      data: { deskId: 'desk-1', date: '2026-10-20', slot: 'MORNING' as const },
      metadata: {},
    };
    const result = firstValueFrom(service.book('org-1', payload));

    const request = httpController.expectOne({
      method: 'POST',
      url: `${API}/command/organizations/org-1/desk-bookings`,
    });
    expect(request.request.body).toEqual(payload);
    request.flush({ data: { id: 'booking-1' } });

    expect(await result).toEqual({ id: 'booking-1' });
  });

  it('should list my bookings', async () => {
    const result = firstValueFrom(service.mine());

    httpController
      .expectOne({ method: 'GET', url: `${API}/query/desk-bookings/mine` })
      .flush({ data: [] });

    expect(await result).toEqual({ data: [] });
  });

  it('should list my bookings by filter', async () => {
    const result = firstValueFrom(
      service.mine({
        status: 'COMPLETED',
        from: '2026-01-01',
        to: '2026-03-31',
        organization: ['org-1'],
        slot: ['MORNING', 'FULL_DAY'],
        search: 'A-1',
        $top: 25,
        $skip: 50,
      })
    );

    httpController
      .expectOne(
        request =>
          request.method === 'GET' &&
          request.url === `${API}/query/desk-bookings/mine` &&
          request.params.get('status') === 'COMPLETED' &&
          request.params.get('from') === '2026-01-01' &&
          request.params.get('to') === '2026-03-31' &&
          request.params.get('organization') === 'org-1' &&
          request.params.getAll('slot')?.join() === 'MORNING,FULL_DAY' &&
          request.params.get('search') === 'A-1' &&
          request.params.get('$top') === '25' &&
          request.params.get('$skip') === '50'
      )
      .flush({ data: [] });

    expect(await result).toEqual({ data: [] });
  });

  it('should cancel a booking', async () => {
    const result = firstValueFrom(service.cancel('booking-1'), {
      defaultValue: undefined,
    });

    httpController
      .expectOne({
        method: 'DELETE',
        url: `${API}/command/desk-bookings/booking-1`,
      })
      .flush(null, { status: 204, statusText: 'No Content' });

    await result;
  });

  it('should book a desk on behalf of an employee', async () => {
    const payload = {
      data: {
        deskId: 'desk-1',
        date: '2026-10-20',
        slot: 'FULL_DAY' as const,
        personId: 'person-2',
      },
      metadata: {},
    };
    const result = firstValueFrom(service.book('org-1', payload));

    const request = httpController.expectOne({
      method: 'POST',
      url: `${API}/command/organizations/org-1/desk-bookings`,
    });
    expect(request.request.body).toEqual(payload);
    request.flush({ data: { id: 'booking-2' } });

    expect(await result).toEqual({ id: 'booking-2' });
  });

  it('should list the bookings of an organization by filter', async () => {
    const result = firstValueFrom(
      service.organizationBookings('org-1', {
        status: 'UPCOMING',
        floorPlan: ['plan-1'],
        desk: ['desk-1', 'desk-2'],
        person: ['person-2'],
        search: 'Bob',
        $top: 25,
        $skip: 25,
      })
    );

    httpController
      .expectOne(
        request =>
          request.method === 'GET' &&
          request.url === `${API}/query/organizations/org-1/desk-bookings` &&
          request.params.get('status') === 'UPCOMING' &&
          request.params.get('floorPlan') === 'plan-1' &&
          request.params.getAll('desk')?.join() === 'desk-1,desk-2' &&
          request.params.get('person') === 'person-2' &&
          request.params.get('search') === 'Bob' &&
          request.params.get('$top') === '25' &&
          request.params.get('$skip') === '25'
      )
      .flush({ data: [] });

    expect(await result).toEqual({ data: [] });
  });

  it('should export the bookings of an organization without paging', async () => {
    const result = firstValueFrom(
      service.export('org-1', {
        from: '2026-11-01',
        floorPlan: ['plan-1'],
        $top: 25,
        $skip: 50,
      })
    );

    const request = httpController.expectOne(
      request =>
        request.method === 'GET' &&
        request.url ===
          `${API}/query/organizations/org-1/desk-bookings/export` &&
        request.params.get('from') === '2026-11-01' &&
        request.params.get('floorPlan') === 'plan-1' &&
        !request.params.has('$top') &&
        !request.params.has('$skip')
    );
    expect(request.request.responseType).toBe('blob');
    request.flush(new Blob(['csv']));

    expect(await result).toBeInstanceOf(Blob);
  });
});
