import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ProcessRequestDto } from '@vuestra/backend/api';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { CreateTimeLogDto } from '@vuestra/time-logs/api';
import { firstValueFrom } from 'rxjs';
import { TimeLogsApiService } from './time-logs-api.service';

describe('TimeLogsApiService', () => {
  let httpController: HttpTestingController;
  let service: TimeLogsApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpTesting()],
    });

    httpController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(TimeLogsApiService);
  });

  afterEach(() => {
    httpController.verify();
  });

  it('should create a time log', async () => {
    const response = {};

    const result$ = service.create({} as ProcessRequestDto<CreateTimeLogDto>);
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'POST',
        url: `https://api.cycrilabs.com/api/business/command/time-logs`,
      })
      .flush(response);

    expect(await result).toEqual(response);
  });

  it('should read time logs', async () => {
    const response = { id: '123' };

    const result$ = service.read({
      $top: 10,
      $skip: 0,
    });
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/time-logs?$skip=0&$top=10`,
      })
      .flush(response);

    expect(await result).toBeDefined();
  });
});
