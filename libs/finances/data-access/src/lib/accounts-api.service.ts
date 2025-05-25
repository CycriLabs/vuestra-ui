import { inject, Injectable } from '@angular/core';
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
  UpdateAccountDto,
} from '@eam-js/finances/api';
import { map, Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AccountsApiService {
  readonly http = inject(HttpClientService);
  private readonly api = inject(AccountsApi);

  create(account: ProcessRequestDto<CreateAccountDto>): Observable<AccountDto> {
    return this.http
      .post<ProcessResponseDto<AccountDto>>(this.api.commands.base(), account)
      .pipe(map(response => response.data));
  }

  read(
    collectionParams: CollectionRequestDto
  ): Observable<CollectionDto<AccountDto>> {
    return this.http.get<CollectionDto<AccountDto>>(this.api.queries.base(), {
      collectionParams,
    });
  }

  readOne(id: string): Observable<AccountDto> {
    return this.http.get<AccountDto>(`${this.api.queries.account(id)}`);
  }

  update(
    id: string,
    payload: ProcessRequestDto<UpdateAccountDto>
  ): Observable<void> {
    return this.http.patch<void>(this.api.commands.account(id), payload);
  }
}
