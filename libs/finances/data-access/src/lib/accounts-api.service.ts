import { Injectable } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  HttpClientService,
} from '@eam-js/core/http';
import { ProcessRequestDto, ProcessResponseDto } from '@eam-js/core/processes';
import {
  AccountDto,
  AccountsApi,
  CreateAccountDto,
} from '@eam-js/finances/api';
import { map, Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AccountsApiService {
  constructor(private readonly http: HttpClientService) {}

  create(account: ProcessRequestDto<CreateAccountDto>): Observable<AccountDto> {
    return this.http
      .post<ProcessResponseDto<AccountDto>>(AccountsApi.command.base(), account)
      .pipe(map(response => response.data));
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
