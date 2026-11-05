import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { firstValueFrom } from 'rxjs';
import { TimeLogsSummaryApiService } from './time-logs-summary-api.service';

describe('TimeLogsSummaryApiService', () => {
  let httpController: HttpTestingController;
  let service: TimeLogsSummaryApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpTesting()],
    });

    httpController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(TimeLogsSummaryApiService);
  });

  afterEach(() => {
    httpController.verify();
  });

  it('should get summary by entity', async () => {
    const response = { id: '123' };

    const result$ = service.getSummaryByEntity({
      businessIdentifier: 'test',
      businessModule: 'test',
      businessType: 'test',
    });
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/time-logs-summary/by-entity?businessIdentifier=test&businessModule=test&businessType=test`,
      })
      .flush(response);

    expect(await result).toBeDefined();
  });
});
