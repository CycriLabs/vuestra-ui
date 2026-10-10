import { Component, inject, signal } from '@angular/core';
import { form, FormField, required, submit } from '@angular/forms/signals';
import { createPayload } from '@eam-js/backend/api';
import { Button } from '@eam-js/components/button';
import {
  CollectionSelectComponent,
  DataLoader,
} from '@eam-js/components/collection-select';
import {
  DIALOG_DATA,
  DialogImports,
  DialogRef,
} from '@eam-js/components/dialog';
import { FileUpload } from '@eam-js/components/file-upload';
import { FormFieldImports } from '@eam-js/components/form-field';
import { Icon } from '@eam-js/components/icon';
import { NotificationBox } from '@eam-js/components/notification';
import { SelectLabelDef, SelectOptionDef } from '@eam-js/components/select';
import { ApiError } from '@eam-js/core/http';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { AccountDto } from '@eam-js/finances/api';
import {
  AccountsApiService,
  AccountTransactionsApiService,
} from '@eam-js/finances/data-access';
import { AccountOption } from '@eam-js/finances/ui';
import { lastValueFrom } from 'rxjs';

export interface CreateReceiptTransactionDialogData {
  entity: AccountDto | null;
}

@Component({
  selector: 'create-receipt-transaction-dialog',
  imports: [
    TranslocoDirective,
    FormField,
    Button,
    DialogImports,
    CollectionSelectComponent,
    FileUpload,
    FormFieldImports,
    Icon,
    NotificationBox,
    SelectLabelDef,
    SelectOptionDef,
    AccountOption,
  ],
  template: `
    <form *transloco="let t; prefix: 'finances'" (submit)="onCreate($event)">
      <div eamx-dialog-title icon="receipt_long">
        {{ t('sec-receipt-transaction.title') }}
      </div>

      <div eamx-dialog-content>
        <div class="flex flex-col gap-2">
          @if (error()) {
            <eamx-notification-box type="error">
              {{ error() }}
            </eamx-notification-box>
          }

          <eamx-form-field class="w-full">
            <label eamxLabel for="account">
              {{ t('sec-receipt-transaction.account') }}
            </label>
            <eamx-collection-select
              id="account"
              [dataLoader]="accountLoader"
              [formField]="form.account"
              [placeholder]="t('sec-receipt-transaction.account')"
            >
              <ng-template eamxSelectLabel let-item>
                <account-option [account]="item" />
              </ng-template>
              <ng-template eamxSelectOption let-item>
                <account-option [account]="item" />
              </ng-template>
            </eamx-collection-select>
          </eamx-form-field>

          <eamx-file-upload
            accept="image/*"
            (filesChanged)="onFileInput($event)"
          />
        </div>
      </div>

      <div eamx-dialog-actions>
        <button
          eamx-button
          type="button"
          variant="outline"
          (click)="onCancel()"
        >
          {{ t('dialog.cancel') }}
        </button>
        <button eamx-button type="submit">
          <eamx-icon>add</eamx-icon>
          {{ t('dialog.create') }}
        </button>
      </div>
    </form>
  `,
})
export class CreateReceiptTransactionDialog {
  private readonly accountsService = inject(AccountsApiService);
  private readonly service = inject(AccountTransactionsApiService);
  private readonly dialogRef = inject<DialogRef<boolean>>(DialogRef);
  private readonly data =
    inject<CreateReceiptTransactionDialogData>(DIALOG_DATA);

  protected readonly formModel = signal<{
    account: AccountDto | null;
  }>({
    account: this.data?.entity ? this.data.entity : null,
  });
  protected readonly form = form(this.formModel, schemaPath => {
    required(schemaPath.account);
  });

  protected readonly accountLoader: DataLoader<AccountDto> = params =>
    this.accountsService.read(params);

  private readonly file = signal<File | null>(null);
  protected readonly error = signal('');

  onFileInput(fileList: File[]) {
    if (fileList?.length === 1) {
      this.file.set(fileList[0]);
    }
  }

  onCreate(event: Event) {
    event.preventDefault();

    submit(this.form, async f => {
      const formValue = f().value();
      const receipt = this.file();
      if (!formValue.account || !receipt) {
        return;
      }

      const data = new FormData();
      data.append('receipt', receipt, 'receipt.jpg');
      data.append(
        'payload',
        JSON.stringify(
          createPayload({
            mimeType: receipt.type,
            name: receipt.name,
          })
        )
      );

      try {
        await lastValueFrom(
          this.service.createReceipt(formValue.account.id, data)
        );
        this.dialogRef.close(true);
      } catch (err: unknown) {
        this.error.set((err as ApiError).message);
        return;
      }
    });
  }

  onCancel() {
    this.dialogRef.close(false);
  }
}
