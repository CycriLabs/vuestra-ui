import {
  ChangeDetectionStrategy,
  Component,
  inject,
  output,
  signal,
} from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import {
  CollectionSelectComponent,
  DataLoader,
} from '@eam-js/components/collection-select';
import { FileUpload } from '@eam-js/components/file-upload';
import { createPayload } from '@eam-js/core/processes';
import { AccountDto, TransactionDto } from '@eam-js/finances/api';
import {
  AccountsApiService,
  AccountTransactionsApiService,
} from '@eam-js/finances/data-access';

@Component({
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    CollectionSelectComponent,
    FileUpload,
  ],
  selector: 'create-receipt-transaction-form',
  template: `
    <form [formGroup]="formGroup" (ngSubmit)="onCreate()">
      <div class="py-2">
        <eamx-collection-select
          placeholder="Account"
          bindLabel="name"
          filterProperty="name"
          orderByProperty="name"
          formControlName="account"
          [dataLoader]="accountLoader"
        />
      </div>

      <eamx-file-upload accept="image/*" (filesChanged)="onFileInput($event)" />

      <div class="form--button-container">
        <button mat-stroked-button type="button" (click)="onCancel()">
          Cancel
        </button>
        <button mat-raised-button type="submit">
          <mat-icon>add</mat-icon>
          Create
        </button>
      </div>
    </form>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateReceiptTransactionFormComponent {
  private readonly accountsService = inject(AccountsApiService);
  private readonly service = inject(AccountTransactionsApiService);

  readonly create = output<TransactionDto>();
  readonly discard = output<void>();

  protected readonly formGroup = new FormGroup({
    account: new FormControl<AccountDto | null>(null, {
      validators: Validators.required,
    }),
  });

  protected readonly accountLoader: DataLoader<AccountDto> = params =>
    this.accountsService.read(params);

  private readonly file = signal<File | null>(null);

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
      .subscribe(transaction => this.create.emit(transaction));
  }

  onCancel() {
    this.discard.emit();
  }
}
