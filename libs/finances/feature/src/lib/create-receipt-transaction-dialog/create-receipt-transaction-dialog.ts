import { Component, inject, signal } from '@angular/core';
import { form, FormField, required, submit } from '@angular/forms/signals';
import { createPayload } from '@vuestra/backend/api';
import { Button } from '@vuestra/components/button';
import {
  CollectionSelectComponent,
  DataLoader,
} from '@vuestra/components/collection-select';
import {
  DIALOG_DATA,
  DialogImports,
  DialogRef,
} from '@vuestra/components/dialog';
import { FileUpload } from '@vuestra/components/file-upload';
import { FormFieldImports } from '@vuestra/components/form-field';
import { Icon } from '@vuestra/components/icon';
import { ApiErrorBox } from '@vuestra/components/notification';
import { SelectLabelDef, SelectOptionDef } from '@vuestra/components/select';
import { ApiError } from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { AccountDto } from '@vuestra/finances/api';
import {
  AccountsApiService,
  AccountTransactionsApiService,
} from '@vuestra/finances/data-access';
import { AccountOption } from '@vuestra/finances/ui';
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
    ApiErrorBox,
    SelectLabelDef,
    SelectOptionDef,
    AccountOption,
  ],
  template: `
    <form *transloco="let t; prefix: 'finances'" (submit)="onCreate($event)">
      <div icon="receipt_long" vx-dialog-title>
        {{ t('sec-receipt-transaction.title') }}
      </div>

      <div vx-dialog-content>
        <div class="flex flex-col gap-2">
          @if (error()) {
            <vx-api-error-box [apiError]="error()" />
          }

          <vx-form-field class="w-full">
            <label for="account" vxLabel>
              {{ t('sec-receipt-transaction.account') }}
            </label>
            <vx-collection-select
              id="account"
              [dataLoader]="accountLoader"
              [formField]="form.account"
              [placeholder]="t('sec-receipt-transaction.account')"
            >
              <ng-template let-item vxSelectLabel>
                <account-option [account]="item" />
              </ng-template>
              <ng-template let-item vxSelectOption>
                <account-option [account]="item" />
              </ng-template>
            </vx-collection-select>
          </vx-form-field>

          <vx-file-upload
            accept="image/*"
            (valueChange)="onFileInput($event)"
          />
        </div>
      </div>

      <div align="end" vx-dialog-actions>
        <button type="button" variant="outline" vx-button (click)="onCancel()">
          {{ t('dialog.cancel') }}
        </button>
        <button type="submit" vx-button>
          <vx-icon>add</vx-icon>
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
  protected readonly error = signal<ApiError | null>(null);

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
        this.error.set(err as ApiError);
        return;
      }
    });
  }

  onCancel() {
    this.dialogRef.close(false);
  }
}
