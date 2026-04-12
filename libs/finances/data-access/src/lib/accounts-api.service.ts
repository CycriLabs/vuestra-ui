import { inject, Injectable } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  RequestBuilder,
} from '@eam-js/core/http';
import { ProcessRequestDto, ProcessResponseDto } from '@eam-js/core/processes';
import {
  AccountDto,
  AccountsApi,
  CreateAccountDto,
  UpdateAccountDto,
} from '@eam-js/finances/api';
import { map, Observable } from 'rxjs';

export const ACCOUNTS_KEYS = {
  all: () => ['accounts'],
};

@Injectable({ providedIn: 'root' })
export class AccountsApiService {
  private readonly rb = inject(RequestBuilder);

  create(account: ProcessRequestDto<CreateAccountDto>): Observable<AccountDto> {
    return this.rb
      .post<
        ProcessResponseDto<AccountDto>,
        ProcessRequestDto<CreateAccountDto>
      >(AccountsApi.COMMAND_ACCOUNTS, { value: account })
      .pipe(map(response => response.data));
  }

  read(
    collectionParams?: CollectionRequestDto
  ): Observable<CollectionDto<AccountDto>> {
    return this.rb.get<CollectionDto<AccountDto>>(AccountsApi.QUERY_ACCOUNTS, {
      query: collectionParams,
    });
  }

  readOne(id: string): Observable<AccountDto> {
    return this.rb.get<AccountDto>(AccountsApi.QUERY_ACCOUNT, { path: { id } });
  }

  update(
    id: string,
    payload: ProcessRequestDto<UpdateAccountDto>
  ): Observable<void> {
    return this.rb.patch<void, ProcessRequestDto<UpdateAccountDto>>(
      AccountsApi.COMMAND_ACCOUNT,
      { value: payload },
      { path: { id } }
    );
  }
}
