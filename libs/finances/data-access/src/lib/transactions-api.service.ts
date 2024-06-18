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
    collectionParams: CollectionRequestDto
  ): Observable<CollectionDto<TransactionDto>> {
    return this.http.get<CollectionDto<TransactionDto>>(
      TransactionsApi.transactions(),
      {
        collectionParams,
      }
    );
  }
}
