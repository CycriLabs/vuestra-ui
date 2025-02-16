import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import {
  FormArray,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import {
  CollectionSelectComponent,
  DataLoader,
} from '@eam-js/components/collection-select';
import { SelectComponent } from '@eam-js/components/select';
import { createPayload } from '@eam-js/core/processes';
import {
  AccountDto,
  CategoryDto,
  TransactionStatus,
  TransactionType,
  TransactionTypeNames,
} from '@eam-js/finances/api';
import {
  AccountsApiService,
  AccountTransactionsApiService,
  CategoriesApiService,
} from '@eam-js/finances/data-access';

@Component({
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatDatepickerModule,
    MatDialogModule,
    MatFormFieldModule,
    MatIconModule,
    MatInput,
    CollectionSelectComponent,
    SelectComponent,
  ],
  selector: 'create-transaction-dialog',
  templateUrl: './create-transaction-dialog.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideNativeDateAdapter()],
})
export class CreateTransactionDialogComponent {
  #accountsService = inject(AccountsApiService);
  #categoriesService = inject(CategoriesApiService);
  #service = inject(AccountTransactionsApiService);
  #dialogRef = inject(MatDialogRef<CreateTransactionDialogComponent>);

  accountLoader: DataLoader<AccountDto> = params =>
    this.#accountsService.read(params);

  categoryLoader: DataLoader<CategoryDto> = params =>
    this.#categoriesService.read(params);

  typeOptions = Object.values(TransactionType).map(type => ({
    value: type,
    label: TransactionTypeNames[type],
  }));

  formGroup = new FormGroup({
    account: new FormControl<AccountDto | null>(null, {
      validators: Validators.required,
    }),
    type: new FormControl<TransactionType>(TransactionType.PURCHASE, {
      validators: Validators.required,
      nonNullable: true,
    }),
    status: new FormControl<TransactionStatus>(TransactionStatus.FINAL, {
      validators: Validators.required,
      nonNullable: true,
    }),
    category: new FormControl<AccountDto | null>(null),
    description: new FormControl<string>('', {
      validators: Validators.required,
      nonNullable: true,
    }),
    amount: new FormControl<number>(0, {
      validators: Validators.required,
      nonNullable: true,
    }),
    issueDate: new FormControl<string>('', {
      validators: Validators.required,
      nonNullable: true,
    }),
    items: new FormArray([]),
  });

  onCreate() {
    if (this.formGroup.invalid) {
      this.formGroup.markAllAsTouched();
      return;
    }

    const { account, ...payload } = this.formGroup.getRawValue();

    this.#service
      .create(
        account!.id,
        createPayload({
          ...payload,
          categoryId: payload.category?.id ?? null,
        })
      )
      .subscribe(() => this.#dialogRef.close());
  }

  onCancel() {
    this.#dialogRef.close();
  }
}
