import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { NotificationPreferenceDto } from '@vuestra/users/api';
import { firstValueFrom } from 'rxjs';
import { NotificationPreferencesApiService } from './notification-preferences-api.service';

const PREFERENCE: NotificationPreferenceDto = {
  type: 'DESK_BOOKING_CREATED',
  channel: 'email',
  enabled: true,
};

describe('NotificationPreferencesApiService', () => {
  let httpController: HttpTestingController;
  let service: NotificationPreferencesApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpTesting()],
    });

    httpController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(NotificationPreferencesApiService);
  });

  afterEach(() => {
    httpController.verify();
  });

  it('reads the preferences of the current person', async () => {
    const result = firstValueFrom(service.mine());

    httpController
      .expectOne({
        method: 'GET',
        url: 'https://api.cycrilabs.com/api/business/query/notification-preferences/mine',
      })
      .flush({
        data: [PREFERENCE],
        meta: { count: 1, filterCount: 1, totalCount: 1 },
      });

    expect(await result).toEqual([PREFERENCE]);
  });

  it('updates the preferences of the current person as a process request', async () => {
    const preference = { ...PREFERENCE, enabled: false };

    const result = firstValueFrom(service.updateMine([preference]));

    const request = httpController.expectOne({
      method: 'PUT',
      url: 'https://api.cycrilabs.com/api/business/command/notification-preferences/mine',
    });
    expect(request.request.body).toEqual({
      data: { preferences: [preference] },
      metadata: {},
    });
    request.flush({ data: null, metadata: {} });

    expect(await result).toBeUndefined();
  });
});
