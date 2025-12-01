import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { Button } from '@eam-js/components/button';
import {
  CollectionSelectComponent,
  DataLoader,
} from '@eam-js/components/collection-select';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@eam-js/components/dialog';
import { FileUpload } from '@eam-js/components/file-upload';
import { Icon } from '@eam-js/components/icon';
import { createPayload } from '@eam-js/core/processes';
import { AccountDto } from '@eam-js/finances/api';
import {
  AccountsApiService,
  AccountTransactionsApiService,
} from '@eam-js/finances/data-access';

export interface CreateReceiptTransactionDialogData {
  entity: AccountDto | null;
}

@Component({
  selector: 'create-receipt-transaction-dialog',
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    Button,
    Icon,
    CollectionSelectComponent,
    FileUpload,
  ],
  template: `
    <form [formGroup]="formGroup" (ngSubmit)="onCreate()">
      <div mat-dialog-title>Add receipt transaction</div>

      <div mat-dialog-content>
        <div class="flex flex-col gap-2">
          <eamx-collection-select
            bindLabel="name"
            filterProperty="name"
            formControlName="account"
            orderByProperty="name"
            placeholder="Account"
            [dataLoader]="accountLoader"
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

  protected readonly formGroup = new FormGroup({
    account: new FormControl<AccountDto | null>(null, {
      validators: Validators.required,
      nonNullable: true,
    }),
  });

  protected readonly accountLoader: DataLoader<AccountDto> = params =>
    this.accountsService.read(params);

  private readonly file = signal<File | null>(null);

  constructor() {
    if (this.data) {
      this.formGroup.patchValue({
        account: this.data.entity,
      });
    }
  }

  onFileInput(fileList: File[]) {
    if (fileList?.length === 1) {
      this.file.set(fileList[0]);
    }
  }

  onCreate() {
    const receipt = this.file();
    if (this.formGroup.invalid || !receipt) {
      this.formGroup.markAllAsTouched();
      return;
    }

    const { account } = this.formGroup.getRawValue();
    if (!account) {
      return;
    }

    const data = new FormData();
    data.append('receipt', receipt, 'receipt.jpg');
    data.append('payload', JSON.stringify(createPayload({})));

    this.service
      .createReceipt(account.id, data)
      .subscribe(() => this.dialogRef.close(true));
  }

  onCancel() {
    this.dialogRef.close(false);
  }
}
