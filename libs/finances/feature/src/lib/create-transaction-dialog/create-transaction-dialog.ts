import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { form, FormField, required, submit } from '@angular/forms/signals';
import { provideDateFnsAdapter } from '@angular/material-date-fns-adapter';
import { MatDatepickerModule } from '@angular/material/datepicker';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { Button } from '@eam-js/components/button';
import { Checkbox } from '@eam-js/components/checkbox';
import {
  CollectionSelectComponent,
  DataLoader,
} from '@eam-js/components/collection-select';
import { FormFieldImports } from '@eam-js/components/form-field';
import { Icon } from '@eam-js/components/icon';
import { Input } from '@eam-js/components/input';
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
  TransactionItemDto,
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

const initialModel = {
  account: null as AccountDto | null,
  type: TransactionType.PURCHASE,
  status: TransactionStatus.FINAL,
  category: null as CategoryDto | null,
  description: '',
  amount: 0,
  issueDate: new Date(),
  items: [] as TransactionItemDto[],
};

export interface CreateTransactionDialogData {
  entity: AccountDto | null;
}

@Component({
  selector: 'create-transaction-dialog',
  imports: [
    MatDatepickerModule,
    MatDialogModule,
    Button,
    Checkbox,
    CollectionSelectComponent,
    FormFieldImports,
    Icon,
    Input,
    NotificationBox,
    LoadingButtonDirective,
    SelectComponent,
    NgOptionTemplateDirective,
    NgLabelTemplateDirective,
    TransactionCategory,
    FormField,
  ],
  template: `
    <form (submit)="onCreate($event)">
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
            orderByProperty="name"
            placeholder="Account"
            [dataLoader]="accountLoader"
            [formField]="form.account"
          />

          <eamx-select
            bindValue="value"
            placeholder="Transaction Type"
            [formField]="form.type"
            [items]="typeOptions"
          />

          <eamx-collection-select
            bindLabel="name"
            filterProperty="name"
            orderByProperty="name"
            placeholder="Category"
            [dataLoader]="categoryLoader"
            [formField]="form.category"
          >
            <ng-template let-item="item" ng-label-tmp>
              <transaction-category [category]="item" />
            </ng-template>
            <ng-template let-item="item" ng-option-tmp>
              <transaction-category [category]="item" />
            </ng-template>
          </eamx-collection-select>

          <eamx-form-field class="w-full">
            <label eamxLabel for="description">Description</label>
            <input eamxInput type="text" [formField]="form.description" />
            <eamx-hint>
              Optionally add a description for your account.
            </eamx-hint>
          </eamx-form-field>

          <eamx-form-field class="w-full">
            <label eamxLabel for="amount">Amount</label>
            <input
              eamxInput
              step=".01"
              type="number"
              [formField]="form.amount"
            />
            <eamx-hint>Specify the transaction amount.</eamx-hint>
          </eamx-form-field>

          <eamx-form-field class="w-full">
            <label eamxLabel for="issueDate">Issue Date</label>
            <input
              eamxInput
              [formField]="form.issueDate"
              [matDatepicker]="datepicker"
            />
            <mat-datepicker-toggle matIconSuffix [for]="datepicker" />
            <mat-datepicker #datepicker />
          </eamx-form-field>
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

  protected readonly model = signal({ ...initialModel });

  protected readonly form = form(this.model, schemaPath => {
    required(schemaPath.account);
    required(schemaPath.type);
    required(schemaPath.status);
    required(schemaPath.description);
    required(schemaPath.amount);
    required(schemaPath.issueDate);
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
    this.model.set({ ...initialModel });
    if (this.data && this.data.entity) {
      this.model.set({ ...this.model(), account: this.data.entity });
    }
  }

  onCreate(event: Event) {
    event.preventDefault();

    submit(this.form, async f => {
      const payload = f().value();

      this.service
        .create(
          payload.account!.id,
          createPayload({
            ...payload,
            issueDate: payload.issueDate.toISOString(),
            categoryId: payload.category?.id ?? null,
            items: [],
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
    });
  }

  onCancel() {
    this.dialogRef.close(this.transactionCreated);
  }
}
