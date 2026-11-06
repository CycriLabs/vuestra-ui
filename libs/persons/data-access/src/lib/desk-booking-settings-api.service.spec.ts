import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { firstValueFrom } from 'rxjs';
import { DeskBookingSettingsApiService } from './desk-booking-settings-api.service';

const API = 'https://api.cycrilabs.com/api/business';
const SETTINGS = 'organizations/org-1/desk-booking-settings';

describe('DeskBookingSettingsApiService', () => {
  let httpController: HttpTestingController;
  let service: DeskBookingSettingsApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpTesting()] });
    httpController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(DeskBookingSettingsApiService);
  });

  afterEach(() => httpController.verify());

  it('should read the settings of an organization', async () => {
    const settings = {
      organizationId: 'org-1',
      windowDays: 14,
      maxUpcomingBookings: 0,
      cancellationCutoffDays: 0,
    };
    const result = firstValueFrom(service.read('org-1'));

    httpController
      .expectOne({ method: 'GET', url: `${API}/query/${SETTINGS}` })
      .flush(settings);

    expect(await result).toEqual(settings);
  });

  it('should update the settings of an organization', async () => {
    const payload = {
      data: {
        windowDays: 30,
        maxUpcomingBookings: 10,
        cancellationCutoffDays: 1,
      },
      metadata: {},
    };
    const result = firstValueFrom(service.update('org-1', payload));

    const request = httpController.expectOne({
      method: 'PUT',
      url: `${API}/command/${SETTINGS}`,
    });
    expect(request.request.body).toEqual(payload);
    request.flush({ data: { organizationId: 'org-1', ...payload.data } });

    expect(await result).toEqual({ organizationId: 'org-1', ...payload.data });
  });
});
