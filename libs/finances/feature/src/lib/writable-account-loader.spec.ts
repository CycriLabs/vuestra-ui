import { TestBed } from '@angular/core/testing';
import { AccountDto } from '@vuestra/finances/api';
import { AccountsApiService } from '@vuestra/finances/data-access';
import { firstValueFrom, of } from 'rxjs';
import { injectWritableAccountLoader } from './writable-account-loader';

describe('injectWritableAccountLoader', () => {
  const read = vi.fn(() =>
    of({
      data: [
        { id: 'read', name: 'Savings', myPermission: 'READ' },
        { id: 'write', name: 'Checking', myPermission: 'WRITE' },
        { id: 'manage', name: 'Depot', myPermission: 'MANAGE' },
        { id: 'none', name: 'Other' },
      ] as AccountDto[],
      meta: { count: 4, filterCount: 4, totalCount: 4 },
    })
  );
  const setup = () => {
    read.mockClear();
    TestBed.configureTestingModule({
      providers: [{ provide: AccountsApiService, useValue: { read } }],
    });
    return TestBed.runInInjectionContext(() => injectWritableAccountLoader());
  };

  it('should offer only accounts the user may change', async () => {
    const accounts = await firstValueFrom(
      setup()({ $skip: 0, $top: 10, $sort: ['name,asc'] })
    );

    expect(accounts.data.map(account => account.id)).toEqual([
      'write',
      'manage',
    ]);
    // all at once, as pages would get gaps
    expect(read).toHaveBeenCalledWith({ $sort: ['name,asc'] });
  });

  it('should search by name', async () => {
    const accounts = await firstValueFrom(
      setup()({
        $skip: 0,
        filter: [{ field: 'name', operator: '$cont', value: 'dep' }],
      })
    );

    expect(accounts.data.map(account => account.id)).toEqual(['manage']);
  });

  it('should have no further pages', async () => {
    const accounts = await firstValueFrom(setup()({ $skip: 2, $top: 10 }));

    expect(accounts.data).toEqual([]);
    expect(read).not.toHaveBeenCalled();
  });
});
