import { HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  HttpClientService,
} from '@eam-js/core/http';
import { TransactionDto, TransactionsApi } from '@eam-js/finances/api';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class TransactionsApiService {
  readonly http = inject(HttpClientService);
  private readonly api = inject(TransactionsApi);

  read(
    params: HttpParams,
    collectionParams: CollectionRequestDto
  ): Observable<CollectionDto<TransactionDto>> {
    return this.http.get<CollectionDto<TransactionDto>>(
      this.api.queries.base(),
      {
        params,
        collectionParams,
      }
    );
  }
}
