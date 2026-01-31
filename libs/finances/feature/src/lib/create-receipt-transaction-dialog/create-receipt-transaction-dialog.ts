import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { form, FormField, required, submit } from '@angular/forms/signals';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { Button } from '@eam-js/components/button';
import {
  CollectionSelectComponent,
  DataLoader,
} from '@eam-js/components/collection-select';
import { FileUpload } from '@eam-js/components/file-upload';
import { Icon } from '@eam-js/components/icon';
import { NotificationBox } from '@eam-js/components/notification';
import { HttpError } from '@eam-js/core/http';
import { createPayload } from '@eam-js/core/processes';
import { AccountDto } from '@eam-js/finances/api';
import {
  AccountsApiService,
  AccountTransactionsApiService,
} from '@eam-js/finances/data-access';
import { lastValueFrom } from 'rxjs';

export interface CreateReceiptTransactionDialogData {
  entity: AccountDto | null;
}

@Component({
  selector: 'create-receipt-transaction-dialog',
  imports: [
    FormField,
    MatDialogModule,
    Button,
    CollectionSelectComponent,
    FileUpload,
    Icon,
    NotificationBox,
  ],
  template: `
    <form (submit)="onCreate($event)">
      <div mat-dialog-title>Add receipt transaction</div>

      <div mat-dialog-content>
        <div class="flex flex-col gap-2">
          @if (error()) {
            <eamx-notification-box type="error">
              {{ error() }}
            </eamx-notification-box>
          }

          <eamx-collection-select
            bindLabel="name"
            filterProperty="name"
            orderByProperty="name"
            placeholder="Account"
            [dataLoader]="accountLoader"
            [formField]="form.account"
          />

          <eamx-file-upload
            accept="image/*"
            (filesChanged)="onFileInput($event)"
          />
        </div>
      </div>

      <div mat-dialog-actions>
        <button
          eamx-button
          type="button"
          variant="outline"
          (click)="onCancel()"
        >
          Cancel
        </button>
        <button eamx-button type="submit">
          <eamx-icon>add</eamx-icon>
          Create
        </button>
      </div>
    </form>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateReceiptTransactionDialog {
  private readonly accountsService = inject(AccountsApiService);
  private readonly service = inject(AccountTransactionsApiService);
  private readonly dialogRef =
    inject<MatDialogRef<CreateReceiptTransactionDialog, boolean>>(MatDialogRef);
  private readonly data =
    inject<CreateReceiptTransactionDialogData>(MAT_DIALOG_DATA);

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
        this.error.set((err as HttpError).message);
        return;
      }
    });
  }

  onCancel() {
    this.dialogRef.close(false);
  }
}
