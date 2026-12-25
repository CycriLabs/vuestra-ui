import { inject } from '@angular/core';
import { AccessDto } from '@vuestra/access/api';
import { ShareDialog, ShareDialogData } from '@vuestra/access/shared';
import { Dialog } from '@vuestra/components/dialog';
import { ToastService } from '@vuestra/components/toast';
import { TranslocoService } from '@vuestra/core/i18n';
import { AccountDto } from '@vuestra/finances/api';
import {
  ACCOUNTS_KEYS,
  AccountsApiService,
} from '@vuestra/finances/data-access';
import { truthy } from '@vuestra/utilities/rxjs';
import { Observable, tap } from 'rxjs';

/**
 * Returns a function that opens the dialog to change owner, visibility and
 * entries of an account. It emits the saved access, whose `myPermission` is
 * missing if the user has no access any more, and nothing if the user cancels.
 */
export function injectShareAccount(): (
  account: Pick<AccountDto, 'id' | 'name'>
) => Observable<AccessDto> {
  const dialog = inject(Dialog);
  const service = inject(AccountsApiService);
  const toastService = inject(ToastService);
  const transloco = inject(TranslocoService);

  return ({ id, name }) =>
    dialog
      .open<AccessDto, ShareDialogData>(ShareDialog, {
        data: {
          name,
          adapter: {
            queryKey: ACCOUNTS_KEYS.access(id),
            read: () => service.readAccess(id),
            update: access => service.updateAccess(id, access),
            transferOwnership: owner => service.transferOwnership(id, owner),
          },
        },
      })
      .closed.pipe(
        truthy(),
        tap(() =>
          toastService.success({
            title: transloco.translate('finances.sec-account-details.shared'),
            message: transloco.translate(
              'finances.sec-account-details.shared-message'
            ),
          })
        )
      );
}
