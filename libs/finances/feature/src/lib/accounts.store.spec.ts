import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Permission } from '@vuestra/access/api';
import { QueryClient } from '@vuestra/core/http';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { AccountDto } from '@vuestra/finances/api';
import {
  ACCOUNTS_KEYS,
  AccountsApiService,
} from '@vuestra/finances/data-access';
import { of } from 'rxjs';
import { AccountsStore } from './accounts.store';

describe('AccountsStore', () => {
  function setup(myPermission?: Permission) {
    const data = [
      { id: 'a1', myPermission },
      { id: 'a2', myPermission: 'MANAGE' },
    ] as AccountDto[];
    const accounts = {
      data,
      meta: { count: 2, filterCount: 2, totalCount: 2 },
    };
    TestBed.configureTestingModule({
      providers: [
        AccountsStore,
        provideRouter([]),
        provideHttpTesting(),
        {
          provide: AccountsApiService,
          useValue: { read: () => of(accounts) },
        },
      ],
    });
    TestBed.inject(QueryClient).setQueryData(ACCOUNTS_KEYS.all(), accounts);
    const store = TestBed.inject(AccountsStore);
    store.selectEntity(data[0]);
    return store;
  }

  it.each([
    [undefined, false, ['a2']],
    ['READ', false, ['a2']],
    ['WRITE', true, ['a1', 'a2']],
    ['MANAGE', true, ['a1', 'a2']],
  ] as const)(
    'should respect the permission %s',
    async (permission, edit, ids) => {
      const store = setup(permission);
      await vi.waitFor(() => expect(store.selectedEntity()?.id).toBe('a1'));

      expect(store.canEdit()).toBe(edit);
      expect(store.canManage()).toBe(permission === 'MANAGE');
      expect([...store.writableIds()]).toEqual(ids);
      expect([...store.manageableIds()]).toEqual(
        permission === 'MANAGE' ? ['a1', 'a2'] : ['a2']
      );
    }
  );
});
