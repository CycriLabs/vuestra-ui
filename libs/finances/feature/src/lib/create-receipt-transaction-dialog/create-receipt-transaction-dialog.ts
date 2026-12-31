import { Component, computed, inject, signal } from '@angular/core';
import {
  disabled,
  form,
  FormField,
  required,
  submit,
} from '@angular/forms/signals';
import { createPayload } from '@vuestra/backend/api';
import { Button } from '@vuestra/components/button';
import { CollectionSelectComponent } from '@vuestra/components/collection-select';
import {
  DIALOG_DATA,
  DialogImports,
  DialogRef,
} from '@vuestra/components/dialog';
import { FileUpload } from '@vuestra/components/file-upload';
import { FormFieldImports } from '@vuestra/components/form-field';
import { Icon } from '@vuestra/components/icon';
import { LoadingButtonDirective } from '@vuestra/components/loading-button';
import { ApiErrorBox } from '@vuestra/components/notification';
import { SelectLabelDef, SelectOptionDef } from '@vuestra/components/select';
import { ApiError } from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { AccountDto } from '@vuestra/finances/api';
import { AccountTransactionsApiService } from '@vuestra/finances/data-access';
import { AccountOption } from '@vuestra/finances/ui';
import { lastValueFrom } from 'rxjs';
import { injectReceiptErrors } from '../receipt-errors';
import { RECEIPT_FILE_TYPES } from '../receipt-file-types';
import { injectTransactionsReload } from '../transactions-reload';
import { injectWritableAccountLoader } from '../writable-account-loader';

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
    LoadingButtonDirective,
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
            [accept]="fileTypes"
            [disabled]="uploading()"
            [value]="files()"
            (valueChange)="onFiles($event)"
          />

          <p class="text-muted-foreground text-sm empty:hidden" role="status">
            @if (uploading()) {
              {{ t('sec-transactions.reading-receipt') }}
            }
          </p>
        </div>
      </div>

      <div align="end" vx-dialog-actions>
        <button type="button" variant="outline" vx-button (click)="onCancel()">
          {{ t('dialog.cancel') }}
        </button>
        <button
          type="submit"
          vx-button
          [disabled]="!file() || uploading()"
          [loading]="uploading()"
        >
          <vx-icon>add</vx-icon>
          {{ t('dialog.create') }}
        </button>
      </div>
    </form>
  `,
})
export class CreateReceiptTransactionDialog {
  private readonly service = inject(AccountTransactionsApiService);
  private readonly dialogRef = inject<DialogRef<boolean>>(DialogRef);
  private readonly data =
    inject<CreateReceiptTransactionDialogData>(DIALOG_DATA);
  private readonly receiptErrors = injectReceiptErrors();
  private readonly reload = injectTransactionsReload();

  protected readonly uploading = signal(false);

  protected readonly formModel = signal<{
    account: AccountDto | null;
  }>({
    account: this.data?.entity ? this.data.entity : null,
  });
  protected readonly form = form(this.formModel, schemaPath => {
    required(schemaPath.account);
    disabled(schemaPath.account, () => this.uploading());
  });

  protected readonly accountLoader = injectWritableAccountLoader();

  protected readonly fileTypes = RECEIPT_FILE_TYPES;
  protected readonly files = signal<File[]>([]);
  protected readonly file = computed(() => this.files().at(0));
  protected readonly error = signal<ApiError | null>(null);

  onFiles(files: File[]) {
    this.files.set(files);
    // it was about the file before
    this.error.set(null);
  }

  onCreate(event: Event) {
    event.preventDefault();

    submit(this.form, async f => {
      const formValue = f().value();
      const receipt = this.file();
      if (!formValue.account || !receipt || this.uploading()) {
        return;
      }

      const data = new FormData();
      data.append('receipt', receipt, receipt.name);
      data.append(
        'payload',
        JSON.stringify(
          createPayload({
            mimeType: receipt.type,
            name: receipt.name,
          })
        )
      );

      this.uploading.set(true);
      this.error.set(null);
      try {
        // goes on when the dialog is cancelled: the backend may already have
        // created the transaction, so the lists have to be reloaded anyway
        await lastValueFrom(
          this.service
            .createReceipt(formValue.account.id, data)
            .pipe(this.receiptErrors.upload())
        );
        this.reload();
        this.dialogRef.close(true);
      } catch (err: unknown) {
        this.error.set(err as ApiError);
        this.uploading.set(false);
      }
    });
  }

  onCancel() {
    this.dialogRef.close(false);
  }
}
