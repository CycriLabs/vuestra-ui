import { HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { CollectionDto, HttpClientService } from '@eam-js/core/http';
import { AccountBalancesApi, DataPointDto } from '@eam-js/finances/api';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AccountBalancesApiService {
  #http = inject(HttpClientService);

  read(
    id: string,
    params: HttpParams
  ): Observable<CollectionDto<DataPointDto>> {
    return this.#http.get<CollectionDto<DataPointDto>>(
      AccountBalancesApi.query.base(id),
      {
        params,
      }
    );
  }
}
