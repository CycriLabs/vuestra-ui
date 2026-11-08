import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { firstValueFrom } from 'rxjs';
import { ColleaguesApiService } from './colleagues-api.service';

const API = 'https://api.cycrilabs.com/api';

describe('ColleaguesApiService', () => {
  let httpController: HttpTestingController;
  let service: ColleaguesApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpTesting()] });
    httpController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(ColleaguesApiService);
  });

  afterEach(() => httpController.verify());

  it('should list the favourite colleagues', async () => {
    const result = firstValueFrom(service.list());

    httpController
      .expectOne({ method: 'GET', url: `${API}/business/query/colleagues` })
      .flush([{ personId: 'p-1', firstName: 'Anna', organizations: [] }]);

    expect(await result).toEqual([
      { personId: 'p-1', firstName: 'Anna', organizations: [] },
    ]);
  });

  it('should add a colleague and return the favourite', async () => {
    const result = firstValueFrom(service.add('p-1'));

    const request = httpController.expectOne({
      method: 'PUT',
      url: `${API}/business/command/colleagues/p-1`,
    });
    request.flush({ data: { personId: 'p-1', firstName: 'Anna' } });

    expect(await result).toEqual({ personId: 'p-1', firstName: 'Anna' });
  });

  it('should remove a colleague', async () => {
    const result = firstValueFrom(service.remove('p-1'), {
      defaultValue: undefined,
    });

    httpController
      .expectOne({
        method: 'DELETE',
        url: `${API}/business/command/colleagues/p-1`,
      })
      .flush(null);

    await result;
  });

  it('should read the office presence of a day', async () => {
    const result = firstValueFrom(service.officePresence('o-1', '2026-11-09'));

    httpController
      .expectOne({
        method: 'GET',
        url: `${API}/business/query/organizations/o-1/office-presence?date=2026-11-09`,
      })
      .flush({ date: '2026-11-09', namesVisible: true, floorPlans: [] });

    expect((await result).namesVisible).toBe(true);
  });

  it('should read desk suggestions for a date and slot', async () => {
    const result = firstValueFrom(
      service.suggestions('o-1', '2026-11-09', 'MORNING')
    );

    httpController
      .expectOne({
        method: 'GET',
        url: `${API}/business/query/organizations/o-1/desk-suggestions?date=2026-11-09&slot=MORNING`,
      })
      .flush([]);

    expect(await result).toEqual([]);
  });
});
