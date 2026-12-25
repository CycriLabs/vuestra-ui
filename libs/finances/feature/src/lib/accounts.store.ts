import { computed, inject } from '@angular/core';
import { includesPermission, Permission } from '@vuestra/access/api';
import { createPayload } from '@vuestra/backend/api';
import { injectMutation, injectQuery, QueryClient } from '@vuestra/core/http';
import { AccountDto, UpdateAccountDto } from '@vuestra/finances/api';
import {
  ACCOUNTS_KEYS,
  AccountsApiService,
} from '@vuestra/finances/data-access';
import { injectParams, linkedQueryParam } from '@vuestra/utilities/inject';
import { lastValueFrom } from 'rxjs';

const PATH_PARAM_ACCOUNT_ID = 'accountId';
const QUERY_PARAM_ACCOUNT_ID = 'accountId';

export class AccountsStore {
  private readonly queryClient = inject(QueryClient);
  private readonly service = inject(AccountsApiService);

  private readonly pathPramAccountId = injectParams.global<string>(
    PATH_PARAM_ACCOUNT_ID
  );
  private readonly queryParamAccountId = linkedQueryParam<string | null>(
    QUERY_PARAM_ACCOUNT_ID
  );

  readonly selectedEntityId = computed(
    () => this.queryParamAccountId() || this.pathPramAccountId()
  );

  readonly accountsQuery = injectQuery(() => ({
    queryKey: ACCOUNTS_KEYS.all(),
    queryFn: () => lastValueFrom(this.service.read()),
  }));

  readonly selectedEntity = computed(() => {
    const id = this.selectedEntityId();
    return id
      ? this.accountsQuery.data()?.data.find(entity => entity.id === id) || null
      : null;
  });

  readonly entities = computed(() => this.accountsQuery.data()?.data || []);
  /** IDs of the accounts whose data the user may change. */
  readonly writableIds = computed(() => this.idsWith('WRITE'));
  /** IDs of the accounts the user may share. */
  readonly manageableIds = computed(() => this.idsWith('MANAGE'));
  /** Whether the user may change the selected account and its data. */
  readonly canEdit = computed(() =>
    includesPermission(this.selectedEntity()?.myPermission, 'WRITE')
  );
  /** Whether the user may share the selected account. */
  readonly canManage = computed(() =>
    includesPermission(this.selectedEntity()?.myPermission, 'MANAGE')
  );
  readonly error = computed(() => this.accountsQuery.error()?.message || null);
  readonly loading = computed(() => this.accountsQuery.isLoading());

  readonly statusMutation = injectMutation(() => ({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateAccountDto }) =>
      lastValueFrom(this.service.update(id, createPayload(payload))),
    onSuccess: () => this.reload(),
  }));

  selectEntity(entity: AccountDto) {
    this.queryParamAccountId.set(entity.id);
  }

  deselectEntity() {
    this.queryParamAccountId.set(null);
  }

  reload() {
    this.queryClient.invalidateQueries({
      queryKey: ACCOUNTS_KEYS.all(),
    });
  }

  private idsWith(permission: Permission): ReadonlySet<string> {
    return new Set(
      this.entities()
        .filter(account => includesPermission(account.myPermission, permission))
        .map(account => account.id)
    );
  }
}
