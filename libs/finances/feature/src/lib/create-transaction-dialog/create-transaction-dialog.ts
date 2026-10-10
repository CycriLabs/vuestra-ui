import { Component, inject, signal } from '@angular/core';
import { form, FormField, min, required, submit } from '@angular/forms/signals';
import { provideDateFnsAdapter } from '@angular/material-date-fns-adapter';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { createPayload } from '@eam-js/backend/api';
import { Button } from '@eam-js/components/button';
import { Checkbox } from '@eam-js/components/checkbox';
import {
  CollectionSelectComponent,
  DataLoader,
} from '@eam-js/components/collection-select';
import {
  DIALOG_DATA,
  DialogImports,
  DialogRef,
} from '@eam-js/components/dialog';
import { FormFieldImports } from '@eam-js/components/form-field';
import { Icon } from '@eam-js/components/icon';
import { Input } from '@eam-js/components/input';
import { LoadingButtonDirective } from '@eam-js/components/loading-button';
import { NotificationBox } from '@eam-js/components/notification';
import { RadioButton, RadioGroup } from '@eam-js/components/radio-group';
import {
  SelectLabelDef,
  SelectOptionDef,
  Select,
} from '@eam-js/components/select';
import { ApiError } from '@eam-js/core/http';
import { TranslocoDirective } from '@eam-js/core/i18n';
import {
  AccountDto,
  CategoryDto,
  TransactionItemDto,
  type TransactionKind,
  TransactionKinds,
  type TransactionStatus,
} from '@eam-js/finances/api';
import {
  AccountsApiService,
  AccountTransactionsApiService,
  CategoriesApiService,
} from '@eam-js/finances/data-access';
import { AccountOption, TransactionCategory } from '@eam-js/finances/ui';
import { indicate } from '@eam-js/utilities/rxjs';
import { injectTranslatedOptions } from '../utils';

/** Whether money leaves (expense) or enters (income) the account. */
type Direction = 'EXPENSE' | 'INCOME';

const initialModel = {
  direction: 'EXPENSE' as Direction,
  account: null as AccountDto | null,
  kind: 'STANDARD' as TransactionKind,
  status: 'FINAL' as TransactionStatus,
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
    TranslocoDirective,
    MatDatepickerModule,
    Button,
    Checkbox,
    CollectionSelectComponent,
    DialogImports,
    FormFieldImports,
    Icon,
    Input,
    NotificationBox,
    LoadingButtonDirective,
    RadioButton,
    RadioGroup,
    Select,
    SelectOptionDef,
    SelectLabelDef,
    TransactionCategory,
    AccountOption,
    FormField,
  ],
  template: `
    <form *transloco="let t; prefix: 'finances'" (submit)="onCreate($event)">
      <div eamx-dialog-title icon="payments">
        {{ t('sec-transaction-dialog.create-title') }}
      </div>

      <div eamx-dialog-content>
        <div class="flex flex-col gap-2">
          @if (error()) {
            <eamx-notification-box type="error">
              {{ error() }}
            </eamx-notification-box>
          }

          <eamx-form-field class="w-full">
            <label eamxLabel for="account">
              {{ t('sec-transaction-dialog.account') }}
            </label>
            <eamx-collection-select
              id="account"
              [dataLoader]="accountLoader"
              [formField]="form.account"
              [placeholder]="t('sec-transaction-dialog.account')"
            >
              <ng-template eamxSelectLabel let-item>
                <account-option [account]="item" />
              </ng-template>
              <ng-template eamxSelectOption let-item>
                <account-option [account]="item" />
              </ng-template>
            </eamx-collection-select>
          </eamx-form-field>

          <eamx-form-field class="w-full">
            <label eamxLabel for="kind">
              {{ t('sec-transaction-dialog.kind') }}
            </label>
            <eamx-select
              bindValue="value"
              id="kind"
              [formField]="form.kind"
              [items]="kindOptions()"
              [placeholder]="t('sec-transaction-dialog.kind')"
            />
          </eamx-form-field>

          <eamx-form-field class="w-full">
            <label eamxLabel for="category">
              {{ t('sec-transaction-dialog.category') }}
            </label>
            <eamx-collection-select
              bindLabel="name"
              filterProperty="name"
              id="category"
              orderByProperty="name"
              [dataLoader]="categoryLoader"
              [formField]="form.category"
              [placeholder]="t('sec-transaction-dialog.category')"
            >
              <ng-template eamxSelectLabel let-item>
                <transaction-category [category]="item" />
              </ng-template>
              <ng-template eamxSelectOption let-item>
                <transaction-category [category]="item" />
              </ng-template>
            </eamx-collection-select>
          </eamx-form-field>

          <eamx-form-field class="w-full">
            <label eamxLabel for="description">
              {{ t('sec-transaction-dialog.description') }}
            </label>
            <input eamxInput type="text" [formField]="form.description" />
            <eamx-hint>
              {{ t('sec-transaction-dialog.description-hint') }}
            </eamx-hint>
          </eamx-form-field>

          <span class="sr-only" id="direction">
            {{ t('sec-transaction-dialog.direction') }}
          </span>
          <eamx-radio-group
            ariaLabelledby="direction"
            orientation="horizontal"
            [formField]="form.direction"
          >
            <eamx-radio-button value="EXPENSE">
              {{ t('sec-transaction-dialog.expense') }}
            </eamx-radio-button>
            <eamx-radio-button value="INCOME">
              {{ t('sec-transaction-dialog.income') }}
            </eamx-radio-button>
          </eamx-radio-group>

          <eamx-form-field class="w-full">
            <label eamxLabel for="amount">
              {{ t('sec-transaction-dialog.amount') }}
            </label>
            <input
              eamxInput
              id="amount"
              step=".01"
              type="number"
              [formField]="form.amount"
            />
            <eamx-hint>
              {{ t('sec-transaction-dialog.amount-hint') }}
            </eamx-hint>
          </eamx-form-field>

          <eamx-form-field class="w-full">
            <label eamxLabel for="issueDate">
              {{ t('sec-transaction-dialog.issue-date') }}
            </label>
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

      <div eamx-dialog-actions>
        <div class="flex items-center gap-2">
          <eamx-checkbox id="more" [(checked)]="checked" />
          <label eamxLabel for="more">
            {{ t('sec-transaction-dialog.create-more') }}
          </label>
        </div>
        <button
          eamx-button
          type="button"
          variant="outline"
          (click)="onCancel()"
        >
          {{ t('dialog.cancel') }}
        </button>
        <button
          eamx-button
          type="submit"
          [disabled]="loading()"
          [loading]="loading()"
        >
          <eamx-icon>add</eamx-icon>
          {{ t('dialog.create') }}
        </button>
      </div>
    </form>
  `,
  providers: [provideDateFnsAdapter()],
})
export class CreateTransactionDialog {
  private readonly accountsService = inject(AccountsApiService);
  private readonly categoriesService = inject(CategoriesApiService);
  private readonly service = inject(AccountTransactionsApiService);
  private readonly dialogRef = inject<DialogRef<boolean>>(DialogRef);
  private readonly data = inject<CreateTransactionDialogData>(DIALOG_DATA);

  protected readonly accountLoader: DataLoader<AccountDto> = params =>
    this.accountsService.read(params);

  protected readonly categoryLoader: DataLoader<CategoryDto> = params =>
    this.categoriesService.read(params);

  protected readonly kindOptions = injectTranslatedOptions(
    TransactionKinds,
    'finances.transaction-kinds'
  );

  protected readonly model = signal({ ...initialModel });

  protected readonly form = form(this.model, schemaPath => {
    required(schemaPath.account);
    required(schemaPath.kind);
    required(schemaPath.status);
    required(schemaPath.description);
    required(schemaPath.amount);
    min(schemaPath.amount, 0.01);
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
      const { direction, ...payload } = f().value();
      const amount = Math.abs(payload.amount);

      this.service
        .create(
          payload.account!.id,
          createPayload({
            ...payload,
            amount: direction === 'EXPENSE' ? -amount : amount,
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
          error: (err: ApiError) => this.error.set(err.message),
        });
    });
  }

  onCancel() {
    this.dialogRef.close(this.transactionCreated);
  }
}
