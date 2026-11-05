import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { firstValueFrom } from 'rxjs';
import { MarketDataApiService } from './market-data-api.service';

describe('MarketDataApiService', () => {
  let httpController: HttpTestingController;
  let service: MarketDataApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpTesting()],
    });

    httpController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(MarketDataApiService);
  });

  afterEach(() => {
    httpController.verify();
  });

  it('should search instruments', async () => {
    const response = {};

    const result$ = service.searchInstruments('sap');
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/accounting/market-data/instruments?search=sap`,
      })
      .flush(response);

    expect(await result).toBeDefined();
  });

  it('should fetch an instrument', async () => {
    const response = {};

    const result$ = service.readInstrument('SAP.DE');
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/accounting/market-data/instruments/SAP.DE`,
      })
      .flush(response);

    expect(await result).toBeDefined();
  });

  it('should encode the symbol of an instrument', async () => {
    const response = {};

    const result$ = service.readInstrument('^GSPC');
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/accounting/market-data/instruments/%5EGSPC`,
      })
      .flush(response);

    expect(await result).toBeDefined();
  });
});
