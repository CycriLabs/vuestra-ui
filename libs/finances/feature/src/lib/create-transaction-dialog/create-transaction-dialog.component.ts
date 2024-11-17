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
import { LoadingButtonDirective } from '@eam-js/components/loading-button';
import { SelectComponent } from '@eam-js/components/select';
import { createPayload } from '@eam-js/core/processes';
import {
  AccountDto,
  TransactionType,
  TransactionTypeNames,
} from '@eam-js/finances/api';
import {
  AccountsApiService,
  AccountTransactionsApiService,
} from '@eam-js/finances/data-access';

@Component({
  standalone: true,
  imports: [
    MatButtonModule,
    MatDatepickerModule,
    MatDialogModule,
    MatFormFieldModule,
    MatIconModule,
    MatInput,
    ReactiveFormsModule,
    LoadingButtonDirective,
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
  #service = inject(AccountTransactionsApiService);
  #dialogRef = inject(MatDialogRef<CreateTransactionDialogComponent>);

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
    type: new FormControl<TransactionType>(TransactionType.CREDIT, {
      validators: Validators.required,
      nonNullable: true,
    }),
    category: new FormControl<string>('', {
      validators: Validators.required,
      nonNullable: true,
    }),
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
        })
      )
      .subscribe(() => this.#dialogRef.close());
  }

  onCancel() {
    this.#dialogRef.close();
  }
}
