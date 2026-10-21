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
  Select,
  SelectLabelDef,
  SelectOptionDef,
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
            <input type="text" vxInput [formField]="form.description" />
            <vx-hint>
              {{ t('sec-transaction-dialog.description-hint') }}
            </vx-hint>
          </vx-form-field>

          <span class="sr-only" id="direction">
            {{ t('sec-transaction-dialog.direction') }}
          </span>
          <vx-radio-group
            ariaLabelledby="direction"
            orientation="horizontal"
            [formField]="form.direction"
          >
            <vx-radio-button value="EXPENSE">
              {{ t('sec-transaction-dialog.expense') }}
            </vx-radio-button>
            <vx-radio-button value="INCOME">
              {{ t('sec-transaction-dialog.income') }}
            </vx-radio-button>
          </vx-radio-group>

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
            <input
              vxInput
              [formField]="form.issueDate"
              [matDatepicker]="datepicker"
            />
            <mat-datepicker-toggle matIconSuffix [for]="datepicker" />
            <mat-datepicker #datepicker />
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
