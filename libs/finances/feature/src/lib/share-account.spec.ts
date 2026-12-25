import { TestBed } from '@angular/core/testing';
import { AccessDto } from '@vuestra/access/api';
import { ShareDialogData } from '@vuestra/access/shared';
import { Dialog } from '@vuestra/components/dialog';
import { ToastService } from '@vuestra/components/toast';
import { TranslocoService } from '@vuestra/core/i18n';
import { AccountsApiService } from '@vuestra/finances/data-access';
import { of } from 'rxjs';
import { injectShareAccount } from './share-account';

describe('injectShareAccount', () => {
  const access = { visibility: 'PRIVATE', entries: [] } as unknown as AccessDto;

  function setup(closedWith: AccessDto | undefined) {
    const open = vi.fn().mockReturnValue({ closed: of(closedWith) });
    const success = vi.fn();
    const service = {
      readAccess: vi.fn(),
      updateAccess: vi.fn(),
      transferOwnership: vi.fn(),
    };
    TestBed.configureTestingModule({
      providers: [
        { provide: Dialog, useValue: { open } },
        { provide: ToastService, useValue: { success } },
        {
          provide: TranslocoService,
          useValue: { translate: (key: string) => key },
        },
        { provide: AccountsApiService, useValue: service },
      ],
    });
    const share = TestBed.runInInjectionContext(() => injectShareAccount());
    const emitted: AccessDto[] = [];
    share({ id: 'a1', name: 'Household' }).subscribe(a => emitted.push(a));
    const data: ShareDialogData = open.mock.calls[0][1].data;
    return { data, emitted, service, success };
  }

  it('should open the dialog for the given account', () => {
    const { data, service } = setup(undefined);
    const update = { visibility: 'PRIVATE', entries: [] } as const;
    const owner = { ownerType: 'PERSON', ownerId: 'p1' } as const;

    data.adapter.read();
    data.adapter.update({ ...update, entries: [] });
    data.adapter.transferOwnership(owner);

    expect(data.name).toBe('Household');
    expect(service.readAccess).toHaveBeenCalledWith('a1');
    expect(service.updateAccess).toHaveBeenCalledWith('a1', update);
    expect(service.transferOwnership).toHaveBeenCalledWith('a1', owner);
  });

  it('should confirm and emit the saved access', () => {
    const { emitted, success } = setup(access);

    expect(emitted).toEqual([access]);
    expect(success).toHaveBeenCalledTimes(1);
  });

  it('should do nothing if the dialog is cancelled', () => {
    const { emitted, success } = setup(undefined);

    expect(emitted).toEqual([]);
    expect(success).not.toHaveBeenCalled();
  });
});
