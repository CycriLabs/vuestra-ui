import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { firstValueFrom } from 'rxjs';
import { DashboardsApiService } from './dashboards-api.service';

describe('DashboardsApiService', () => {
  let httpController: HttpTestingController;
  let service: DashboardsApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpTesting()],
    });

    httpController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(DashboardsApiService);
  });

  afterEach(() => {
    httpController.verify();
  });

  it('should create a dashboard', async () => {
    const response = {};

    const result$ = service.create({} as any);
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'POST',
        url: `https://api.cycrilabs.com/api/business/command/user-dashboards`,
      })
      .flush(response);

    expect(await result).toEqual(response);
  });

  it('should fetch dashboards', async () => {
    const response = {};

    const result$ = service.read({
      $skip: 0,
      $top: 100,
    });
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/user-dashboards?$skip=0&$top=100`,
      })
      .flush(response);

    expect(await result).toEqual(response);
  });

  it('should fetch a dashboard', async () => {
    const response = {};

    const result$ = service.readOne('123');
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/user-dashboards/123`,
      })
      .flush(response);

    expect(await result).toBeDefined();
  });

  it('should update dashboard widgets', async () => {
    const response = {};

    const result$ = service.updateWidgets('123', {} as any);
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'PUT',
        url: `https://api.cycrilabs.com/api/business/command/user-dashboards/123/widgets`,
      })
      .flush(response);

    expect(await result).toEqual(response);
  });
});
