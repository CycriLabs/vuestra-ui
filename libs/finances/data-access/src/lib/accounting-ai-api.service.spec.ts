import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { firstValueFrom } from 'rxjs';
import { AccountingAiApiService } from './accounting-ai-api.service';

describe('AccountingAiApiService', () => {
  let httpController: HttpTestingController;
  let service: AccountingAiApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpTesting()],
    });

    httpController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(AccountingAiApiService);
  });

  afterEach(() => {
    httpController.verify();
  });

  it('should fetch account balances', async () => {
    const response = {};

    const result$ = service.chat({} as any);
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'POST',
        url: `https://api.cycrilabs.com/api/business/command/ai-nexus`,
      })
      .flush(response);

    expect(await result).toBeDefined();
  });
});
