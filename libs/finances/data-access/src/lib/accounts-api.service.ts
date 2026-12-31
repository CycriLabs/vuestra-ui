import { inject, Service } from '@angular/core';
import {
  AccessDto,
  TransferOwnershipDto,
  UpdateAccessDto,
} from '@vuestra/access/api';
import {
  CollectionDto,
  CollectionRequestDto,
  ProcessRequestDto,
  ProcessResponseDto,
} from '@vuestra/backend/api';
import { RequestBuilder } from '@vuestra/core/http';
import {
  AccountDto,
  AccountsApi,
  CreateAccountDto,
  UpdateAccountDto,
} from '@vuestra/finances/api';
import { map, Observable } from 'rxjs';

export const ACCOUNTS_KEYS = {
  all: () => ['accounts'],
  access: (id: string) => [...ACCOUNTS_KEYS.all(), id, 'access'],
};

@Service()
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

  /** Owner, visibility and entries; needs the permission `MANAGE`. */
  readAccess(id: string): Observable<AccessDto> {
    return this.rb.get<AccessDto>(AccountsApi.QUERY_ACCOUNT_ACCESS, {
      path: { id },
    });
  }

  /** Replaces visibility and entries; needs the permission `MANAGE`. */
  updateAccess(id: string, access: UpdateAccessDto): Observable<AccessDto> {
    return this.rb.put<AccessDto, UpdateAccessDto>(
      AccountsApi.COMMAND_ACCOUNT_ACCESS,
      { value: access },
      { path: { id } }
    );
  }

  /**
   * Makes a person or organization the owner. A person as the previous owner
   * gets a `MANAGE` entry; an organization gets none, but the current person
   * does, unless they become the owner. Needs the permission `MANAGE`.
   */
  transferOwnership(
    id: string,
    owner: TransferOwnershipDto
  ): Observable<AccessDto> {
    return this.rb.put<AccessDto, TransferOwnershipDto>(
      AccountsApi.COMMAND_ACCOUNT_ACCESS_OWNER,
      { value: owner },
      { path: { id } }
    );
  }
}
