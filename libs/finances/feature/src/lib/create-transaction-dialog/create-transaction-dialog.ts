import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import {
  FormArray,
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { provideDateFnsAdapter } from '@angular/material-date-fns-adapter';
import { MatDatepickerModule } from '@angular/material/datepicker';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { Button } from '@eam-js/components/button';
import { Checkbox } from '@eam-js/components/checkbox';
import {
  CollectionSelectComponent,
  DataLoader,
} from '@eam-js/components/collection-select';
import { Label } from '@eam-js/components/form-field';
import { Icon } from '@eam-js/components/icon';
import { LoadingButtonDirective } from '@eam-js/components/loading-button';
import { NotificationBox } from '@eam-js/components/notification';
import {
  NgLabelTemplateDirective,
  NgOptionTemplateDirective,
  SelectComponent,
} from '@eam-js/components/select';
import { HttpError } from '@eam-js/core/http';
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
import { TransactionCategory } from '@eam-js/finances/ui';
import { indicate } from '@eam-js/utilities/rxjs';

export interface CreateTransactionDialogData {
  entity: AccountDto | null;
}

@Component({
  selector: 'create-transaction-dialog',
  imports: [
    FormsModule,
    ReactiveFormsModule,
    MatDatepickerModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInput,
    Button,
    Checkbox,
    CollectionSelectComponent,
    Icon,
    Label,
    NotificationBox,
    LoadingButtonDirective,
    SelectComponent,
    NgOptionTemplateDirective,
    NgLabelTemplateDirective,
    TransactionCategory,
  ],
  template: `
    <form [formGroup]="formGroup" (ngSubmit)="onCreate()">
      <div mat-dialog-title>Add transaction</div>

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
            formControlName="account"
            orderByProperty="name"
            placeholder="Account"
            [dataLoader]="accountLoader"
          />

          <eamx-select
            bindValue="value"
            formControlName="type"
            placeholder="Transaction Type"
            [items]="typeOptions"
          />

          <eamx-collection-select
            bindLabel="name"
            filterProperty="name"
            formControlName="category"
            orderByProperty="name"
            placeholder="Category"
            [dataLoader]="categoryLoader"
          >
            <ng-template let-item="item" ng-label-tmp>
              <transaction-category [category]="item" />
            </ng-template>
            <ng-template let-item="item" ng-option-tmp>
              <transaction-category [category]="item" />
            </ng-template>
          </eamx-collection-select>

          <mat-form-field class="w-full">
            <mat-label>Description</mat-label>
            <input formControlName="description" matInput type="text" />
            <mat-hint align="start">
              <strong>Optionally add a description for your account.</strong>
            </mat-hint>
          </mat-form-field>

          <mat-form-field class="w-full">
            <mat-label>Amount</mat-label>
            <input formControlName="amount" matInput step=".01" type="number" />
            <mat-hint align="start">
              <strong>Specify the transaction amount.</strong>
            </mat-hint>
          </mat-form-field>

          <mat-form-field class="w-full">
            <mat-label>Issue Date</mat-label>
            <input
              formControlName="issueDate"
              matInput
              [matDatepicker]="datepicker"
            />
            <mat-datepicker-toggle matIconSuffix [for]="datepicker" />
            <mat-datepicker #datepicker />
          </mat-form-field>
        </div>
      </div>

      <div mat-dialog-actions>
        <div class="flex items-center gap-2">
          <eamx-checkbox id="more" [(checked)]="checked" />
          <label eamxLabel for="more"> Create more transactions </label>
        </div>
        <button
          eamx-button
          type="button"
          variant="outline"
          (click)="onCancel()"
        >
          Cancel
        </button>
        <button
          eamx-button
          type="submit"
          [disabled]="loading()"
          [loading]="loading()"
        >
          <eamx-icon>add</eamx-icon>
          Create
        </button>
      </div>
    </form>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideDateFnsAdapter()],
})
export class CreateTransactionDialog {
  private readonly accountsService = inject(AccountsApiService);
  private readonly categoriesService = inject(CategoriesApiService);
  private readonly service = inject(AccountTransactionsApiService);
  private readonly dialogRef =
    inject<MatDialogRef<CreateTransactionDialog, boolean>>(MatDialogRef);
  private readonly data = inject<CreateTransactionDialogData>(MAT_DIALOG_DATA);

  protected readonly accountLoader: DataLoader<AccountDto> = params =>
    this.accountsService.read(params);

  protected readonly categoryLoader: DataLoader<CategoryDto> = params =>
    this.categoriesService.read(params);

  protected readonly typeOptions = Object.values(TransactionType).map(type => ({
    value: type,
    label: TransactionTypeNames[type],
  }));

  protected readonly formGroup = new FormGroup({
    account: new FormControl<AccountDto | null>(null, {
      validators: Validators.required,
      nonNullable: true,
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
  protected readonly checked = signal(false);
  /**
   * Indicates whether a transaction has been created. This flag is used to
   * indicate the success of the transaction creation process and refresh the
   * transaction list on close. This happens if a transaction is created,
   * followed by the creation of another transaction. Then, instead, the dialog
   * is closed.
   */
  private transactionCreated = false;

  readonly loading = signal(false);
  readonly error = signal('');

  constructor() {
    this.initFormGroup();
  }

  private initFormGroup() {
    this.formGroup.reset();
    if (this.data) {
      this.formGroup.patchValue({
        account: this.data.entity,
      });
    }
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
      .pipe(indicate(this.loading.set))
      .subscribe({
        next: () => {
          this.transactionCreated = true;
          if (this.checked()) {
            this.initFormGroup();
          } else {
            this.dialogRef.close(this.transactionCreated);
          }
        },
        error: (err: HttpError) => this.error.set(err.message),
      });
  }

  onCancel() {
    this.dialogRef.close(this.transactionCreated);
  }
}
