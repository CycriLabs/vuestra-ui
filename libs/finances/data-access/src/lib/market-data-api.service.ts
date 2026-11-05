import { inject, Service } from '@angular/core';
import { CollectionDto } from '@vuestra/backend/api';
import { RequestBuilder } from '@vuestra/core/http';
import { InstrumentDto, MarketDataApi } from '@vuestra/finances/api';
import { Observable } from 'rxjs';

export const MARKET_DATA_KEYS = {
  all: () => ['market-data'] as const,
  instruments: (search: string) =>
    [...MARKET_DATA_KEYS.all(), 'instruments', search] as const,
  instrument: (symbol: string) =>
    [...MARKET_DATA_KEYS.all(), 'instrument', symbol] as const,
};

/** Looks up instruments at the external market data provider. */
@Service()
export class MarketDataApiService {
  private readonly rb = inject(RequestBuilder);

  /** At most ~10 matches; empty if the search is blank. */
  searchInstruments(search: string): Observable<CollectionDto<InstrumentDto>> {
    return this.rb.get<CollectionDto<InstrumentDto>>(
      MarketDataApi.QUERY_INSTRUMENTS,
      { query: { search } }
    );
  }

  /** The instrument with its details, e.g. currency and country. */
  readInstrument(symbol: string): Observable<InstrumentDto> {
    return this.rb.get<InstrumentDto>(MarketDataApi.QUERY_INSTRUMENT, {
      path: { symbol },
    });
  }
}
