import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { CollectionDto } from '@eam-js/core/http';
import { AccountBalancesApi, DataPointDto } from '@eam-js/finances/api';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AccountBalancesApiService {
  private readonly http = inject(HttpClient);
  private readonly api = inject(AccountBalancesApi);

  read(
    id: string,
    params: HttpParams
  ): Observable<CollectionDto<DataPointDto>> {
    return this.http.get<CollectionDto<DataPointDto>>(
      this.api.queries.base(id),
      {
        params,
      }
    );
  }
}
