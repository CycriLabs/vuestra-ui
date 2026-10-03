import { inject, Injectable } from '@angular/core';
import { CollectionDto } from '@eam-js/backend/api';
import { RequestBuilder } from '@eam-js/core/http';
import { AccountBalancesApi, DataPointDto } from '@eam-js/finances/api';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AccountBalancesApiService {
  private readonly rb = inject(RequestBuilder);

  read(
    id: string,
    queryParams: {
      startDate: string;
      endDate: string;
    }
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
