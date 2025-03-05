import { HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  HttpClientService,
} from '@eam-js/core/http';
import { TransactionDto, TransactionsApi } from '@eam-js/finances/api';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class TransactionsApiService {
  constructor(private readonly http: HttpClientService) {}

  read(
    params: HttpParams,
    collectionParams: CollectionRequestDto
  ): Observable<CollectionDto<TransactionDto>> {
    return this.http.get<CollectionDto<TransactionDto>>(
      TransactionsApi.query.base(),
      {
        params,
        collectionParams,
      }
    );
  }
}
