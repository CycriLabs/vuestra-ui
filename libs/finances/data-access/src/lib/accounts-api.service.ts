import { Injectable } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  HttpClientService,
} from '@eam-js/core/http';
import {
  AccountDto,
  AccountsApi,
  CreateAccountDto,
} from '@eam-js/finances/api';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AccountsApiService {
  constructor(private readonly http: HttpClientService) {}

  create(account: CreateAccountDto): Observable<AccountDto> {
    return this.http.post<AccountDto>(AccountsApi.command.base(), account);
  }

  read(
    collectionParams: CollectionRequestDto
  ): Observable<CollectionDto<AccountDto>> {
    return this.http.get<CollectionDto<AccountDto>>(AccountsApi.query.base(), {
      collectionParams,
    });
  }

  readOne(id: string): Observable<AccountDto> {
    return this.http.get<AccountDto>(`${AccountsApi.query.account(id)}`);
  }
}
