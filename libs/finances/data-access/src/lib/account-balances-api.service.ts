import { inject, Service } from '@angular/core';
import { CollectionDto } from '@vuestra/backend/api';
import { RequestBuilder } from '@vuestra/core/http';
import {
  AccountBalancesApi,
  DataFilterParams,
  DataPointDto,
} from '@vuestra/finances/api';
import { Observable } from 'rxjs';

@Service()
export class AccountBalancesApiService {
  private readonly rb = inject(RequestBuilder);

  read(
    id: string,
    queryParams: DataFilterParams
  ): Observable<CollectionDto<DataPointDto>> {
    return this.rb.get<CollectionDto<DataPointDto>>(
      AccountBalancesApi.QUERY_ACCOUNT_BALANCES,
      {
        path: { id },
        query: queryParams,
      }
    );
  }
}
