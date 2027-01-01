import { DatePicker } from '@vuestra/components/date-picker';
import { Component, inject, signal } from '@angular/core';
import { form, FormField, min, required, submit } from '@angular/forms/signals';
import { createPayload } from '@vuestra/backend/api';
import { Button } from '@vuestra/components/button';
import { Checkbox } from '@vuestra/components/checkbox';
import {
  CollectionSelectComponent,
  DataLoader,
} from '@vuestra/components/collection-select';
import {
  DIALOG_DATA,
  DialogImports,
  DialogRef,
} from '@vuestra/components/dialog';
import { FormFieldImports } from '@vuestra/components/form-field';
import { Icon } from '@vuestra/components/icon';
import { Input } from '@vuestra/components/input';
import { LoadingButtonDirective } from '@vuestra/components/loading-button';
import { NotificationBox } from '@vuestra/components/notification';
import {
  Select,
  SelectLabelDef,
  SelectOptionDef,
} from '@vuestra/components/select';
import { SelectButtonImports } from '@vuestra/components/select-button';
import { ApiError } from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { format } from '@vuestra/core/time';
import {
  AccountDto,
  CategoryDto,
  TransactionItemDto,
  type TransactionKind,
  TransactionKinds,
  type TransactionStatus,
} from '@vuestra/finances/api';
import {
  AccountTransactionsApiService,
  CategoriesApiService,
} from '@vuestra/finances/data-access';
import { AccountOption, TransactionCategory } from '@vuestra/finances/ui';
import { indicate } from '@vuestra/utilities/rxjs';
import { injectTranslatedOptions } from '../utils';
import { injectWritableAccountLoader } from '../writable-account-loader';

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
  date: new Date(),
  items: [] as TransactionItemDto[],
};

export interface CreateTransactionDialogData {
  entity: AccountDto | null;
}

@Component({
  selector: 'create-transaction-dialog',
  imports: [
    SelectButtonImports,
    DatePicker,
    TranslocoDirective,
    Button,
    Checkbox,
    CollectionSelectComponent,
    DialogImports,
    FormFieldImports,
    Icon,
    Input,
    NotificationBox,
    LoadingButtonDirective,
    Select,
    SelectOptionDef,
    SelectLabelDef,
    TransactionCategory,
    AccountOption,
    FormField,
  ],
  template: `
    <form *transloco="let t; prefix: 'finances'" (submit)="onCreate($event)">
      <div icon="payments" vx-dialog-title>
        {{ t('sec-transaction-dialog.create-title') }}
      </div>

      <div vx-dialog-content>
        <div class="flex flex-col gap-2">
          @if (error()) {
            <vx-notification-box type="error">
              {{ error() }}
            </vx-notification-box>
          }

          <vx-form-field class="w-full">
            <label for="account" vxLabel>
              {{ t('sec-transaction-dialog.account') }}
            </label>
            <vx-collection-select
              id="account"
              [dataLoader]="accountLoader"
              [formField]="form.account"
              [placeholder]="t('sec-transaction-dialog.account')"
            >
              <ng-template let-item vxSelectLabel>
                <account-option [account]="item" />
              </ng-template>
              <ng-template let-item vxSelectOption>
                <account-option [account]="item" />
              </ng-template>
            </vx-collection-select>
          </vx-form-field>

          <vx-form-field class="w-full">
            <label for="kind" vxLabel>
              {{ t('sec-transaction-dialog.kind') }}
            </label>
            <vx-select
              bindValue="value"
              id="kind"
              [formField]="form.kind"
              [items]="kindOptions()"
              [placeholder]="t('sec-transaction-dialog.kind')"
            />
          </vx-form-field>

          <vx-form-field class="w-full">
            <label for="category" vxLabel>
              {{ t('sec-transaction-dialog.category') }}
            </label>
            <vx-collection-select
              bindLabel="name"
              filterProperty="name"
              id="category"
              orderByProperty="name"
              [dataLoader]="categoryLoader"
              [formField]="form.category"
              [placeholder]="t('sec-transaction-dialog.category')"
            >
              <ng-template let-item vxSelectLabel>
                <transaction-category [category]="item" />
              </ng-template>
              <ng-template let-item vxSelectOption>
                <transaction-category [category]="item" />
              </ng-template>
            </vx-collection-select>
          </vx-form-field>

          <vx-form-field class="w-full">
            <label for="description" vxLabel>
              {{ t('sec-transaction-dialog.description') }}
            </label>
            <input
              id="description"
              type="text"
              vxInput
              [formField]="form.description"
            />
            <vx-hint>
              {{ t('sec-transaction-dialog.description-hint') }}
            </vx-hint>
          </vx-form-field>

          <vx-select-button
            class="self-start"
            [attr.aria-label]="t('sec-transaction-dialog.direction')"
            [formField]="form.direction"
          >
            <vx-select-button-option value="EXPENSE">
              {{ t('sec-transaction-dialog.expense') }}
            </vx-select-button-option>
            <vx-select-button-option value="INCOME">
              {{ t('sec-transaction-dialog.income') }}
            </vx-select-button-option>
          </vx-select-button>

          <vx-form-field class="w-full">
            <label for="amount" vxLabel>
              {{ t('sec-transaction-dialog.amount') }}
            </label>
            <input
              id="amount"
              step=".01"
              type="number"
              vxInput
              [formField]="form.amount"
            />
            <vx-hint>
              {{ t('sec-transaction-dialog.amount-hint') }}
            </vx-hint>
          </vx-form-field>

          <vx-form-field class="w-full">
            <label for="issueDate" vxLabel>
              {{ t('sec-transaction-dialog.issue-date') }}
            </label>
            <vx-date-picker id="issueDate" [formField]="form.date" />
          </vx-form-field>
        </div>
      </div>

      <div vx-dialog-actions>
        <div class="flex items-center gap-2">
          <vx-checkbox id="more" [(checked)]="checked" />
          <label for="more" vxLabel>
            {{ t('sec-transaction-dialog.create-more') }}
          </label>
        </div>

        <div class="grow"></div>

        <button type="button" variant="outline" vx-button (click)="onCancel()">
          {{ t('dialog.cancel') }}
        </button>
        <button
          type="submit"
          vx-button
          [disabled]="loading()"
          [loading]="loading()"
        >
          <vx-icon>add</vx-icon>
          {{ t('dialog.create') }}
        </button>
      </div>
    </form>
  `,
})
export class CreateTransactionDialog {
  private readonly categoriesService = inject(CategoriesApiService);
  private readonly service = inject(AccountTransactionsApiService);
  private readonly dialogRef = inject<DialogRef<boolean>>(DialogRef);
  private readonly data = inject<CreateTransactionDialogData>(DIALOG_DATA);

  protected readonly accountLoader = injectWritableAccountLoader();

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
    required(schemaPath.date);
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
            date: format(payload.date, 'yyyy-MM-dd'),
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
              this.error.set('');
              // the next form starts without the errors of the empty fields
              this.form().reset();
              this.form.description().focusBoundControl();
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
