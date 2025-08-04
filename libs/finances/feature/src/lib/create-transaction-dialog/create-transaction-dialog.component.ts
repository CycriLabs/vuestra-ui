import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
} from '@angular/core';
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
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import {
  CollectionSelectComponent,
  DataLoader,
} from '@eam-js/components/collection-select';
import {
  NgLabelTemplateDirective,
  NgOptionTemplateDirective,
  SelectComponent,
} from '@eam-js/components/select';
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
import { CategoryComponent } from '@eam-js/finances/ui';

export interface CreateTransactionDialogData {
  entity: AccountDto | null;
}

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
    NgOptionTemplateDirective,
    NgLabelTemplateDirective,
    CategoryComponent,
  ],
  selector: 'create-transaction-dialog',
  templateUrl: './create-transaction-dialog.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideNativeDateAdapter()],
})
export class CreateTransactionDialogComponent {
  private readonly accountsService = inject(AccountsApiService);
  private readonly categoriesService = inject(CategoriesApiService);
  private readonly service = inject(AccountTransactionsApiService);
  private readonly dialogRef =
    inject<MatDialogRef<CreateTransactionDialogComponent, boolean>>(
      MatDialogRef
    );
  private readonly data = inject<CreateTransactionDialogData>(MAT_DIALOG_DATA);

  accountLoader: DataLoader<AccountDto> = params =>
    this.accountsService.read(params);

  categoryLoader: DataLoader<CategoryDto> = params =>
    this.categoriesService.read(params);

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
    issueDate: new FormControl<Date>(new Date(), {
      validators: Validators.required,
      nonNullable: true,
    }),
    items: new FormArray([]),
  });

  constructor() {
    effect(() => {
      if (this.data) {
        this.formGroup.patchValue({
          account: this.data.entity,
        });
      }
    });
  }

  onCreate() {
    const { account, ...payload } = this.formGroup.getRawValue();
    if (this.formGroup.invalid || !account) {
      this.formGroup.markAllAsTouched();
      return;
    }

    this.service
      .create(
        account.id,
        createPayload({
          ...payload,
          issueDate: payload.issueDate.toISOString(),
          categoryId: payload.category?.id ?? null,
        })
      )
      .subscribe(() => this.dialogRef.close(true));
  }

  onCancel() {
    this.dialogRef.close(false);
  }
}
