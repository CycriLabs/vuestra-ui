import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { firstValueFrom } from 'rxjs';
import { CalendarFeedApiService } from './calendar-feed-api.service';

const API = 'https://api.cycrilabs.com/api';

describe('CalendarFeedApiService', () => {
  let httpController: HttpTestingController;
  let service: CalendarFeedApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpTesting()] });
    httpController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(CalendarFeedApiService);
  });

  afterEach(() => httpController.verify());

  it('should read the feed of the current person', async () => {
    const result = firstValueFrom(service.read());

    httpController
      .expectOne({ method: 'GET', url: `${API}/business/query/calendar-feed` })
      .flush({ active: true, created: '2026-11-08T10:00:00' });

    expect(await result).toEqual({
      active: true,
      created: '2026-11-08T10:00:00',
    });
  });

  it('should regenerate the feed and return its token', async () => {
    const result = firstValueFrom(service.regenerate());

    httpController
      .expectOne({
        method: 'POST',
        url: `${API}/business/command/calendar-feed`,
      })
      .flush({ data: { active: true, token: 'secret' } });

    expect(await result).toEqual({ active: true, token: 'secret' });
  });

  it('should revoke the feed', async () => {
    const result = firstValueFrom(service.revoke(), {
      defaultValue: undefined,
    });

    httpController
      .expectOne({
        method: 'DELETE',
        url: `${API}/business/command/calendar-feed`,
      })
      .flush(null);

    await result;
  });

  it('should build the absolute feed URL', () => {
    expect(service.feedUrl('a-b_c')).toBe(
      `${API}/public/calendar/feeds/a-b_c.ics`
    );
  });
});
