import { HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { CollectionDto, HttpClientService } from '@eam-js/core/http';
import {
  AccountBalanceEntryDto,
  AccountBalancesApi,
} from '@eam-js/finances/api';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AccountBalancesApiService {
  #http = inject(HttpClientService);

  read(
    id: string,
    params: HttpParams
  ): Observable<CollectionDto<AccountBalanceEntryDto>> {
    return this.#http.get<CollectionDto<AccountBalanceEntryDto>>(
      AccountBalancesApi.query.base(id),
      {
        params,
      }
    );
  }
}
