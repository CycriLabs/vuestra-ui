import {
  ChangeDetectionStrategy,
  Component,
  computed,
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
import { DomSanitizer } from '@angular/platform-browser';
import {
  CollectionSelectComponent,
  DataLoader,
} from '@eam-js/components/collection-select';
import { createPayload } from '@eam-js/core/processes';
import {
  AccountDto,
  TransactionDto,
  TransactionType,
  TransactionTypeNames,
} from '@eam-js/finances/api';
import {
  AccountsApiService,
  AccountTransactionsApiService,
} from '@eam-js/finances/data-access';

@Component({
  imports: [
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    ReactiveFormsModule,
    CollectionSelectComponent,
  ],
  selector: 'create-receipt-transaction-form',
  templateUrl: './create-receipt-transaction-form.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateReceiptTransactionFormComponent {
  create = output<TransactionDto>();
  discard = output<void>();

  #accountsService = inject(AccountsApiService);
  #service = inject(AccountTransactionsApiService);
  #sanitizer = inject(DomSanitizer);

  accountLoader: DataLoader<AccountDto> = params =>
    this.#accountsService.read(params);

  typeOptions = Object.values(TransactionType).map(type => ({
    value: type,
    label: TransactionTypeNames[type],
  }));

  formGroup = new FormGroup({
    account: new FormControl<AccountDto | null>(null, {
      validators: Validators.required,
    }),
  });

  file = signal<File | null>(null);
  imageUrl = computed(() => {
    if (!this.file()) {
      return null;
    }
    const url = URL.createObjectURL(this.file()!);
    return this.#sanitizer.bypassSecurityTrustUrl(url);
  }, {});

  onFileInput(fileList: FileList | null) {
    if (fileList?.length === 1) {
      this.file.set(fileList[0]);
    }
  }

  onCreate() {
    if (this.formGroup.invalid || !this.file()) {
      this.formGroup.markAllAsTouched();
      return;
    }

    const { account } = this.formGroup.getRawValue();
    const data = new FormData();
    data.append('receipt', this.file()!, 'receipt.jpg');
    data.append('payload', JSON.stringify(createPayload({})));

    this.#service
      .createReceipt(account!.id, data)
      .subscribe(transaction => this.create.emit(transaction));
  }

  onCancel() {
    this.discard.emit();
  }
}
