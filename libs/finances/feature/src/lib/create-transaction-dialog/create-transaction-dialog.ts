import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { form, FormField, required, submit } from '@angular/forms/signals';
import { provideDateFnsAdapter } from '@angular/material-date-fns-adapter';
import { MatDatepickerModule } from '@angular/material/datepicker';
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
    Button,
    Checkbox,
    CollectionSelectComponent,
    DialogImports,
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
      <div vx-dialog-title>Add transaction</div>

      <div vx-dialog-content>
        <div class="flex flex-col gap-2">
          @if (error()) {
            <vx-notification-box type="error">
              {{ error() }}
            </vx-notification-box>
          }

          <vx-collection-select
            bindLabel="name"
            filterProperty="name"
            orderByProperty="name"
            placeholder="Account"
            [dataLoader]="accountLoader"
            [formField]="form.account"
          />

          <vx-select
            bindValue="value"
            placeholder="Transaction Type"
            [formField]="form.type"
            [items]="typeOptions"
          />

          <vx-collection-select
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
          </vx-collection-select>

          <vx-form-field class="w-full">
            <label for="description" vxLabel>Description</label>
            <input type="text" vxInput [formField]="form.description" />
            <vx-hint> Optionally add a description for your account. </vx-hint>
          </vx-form-field>

          <vx-form-field class="w-full">
            <label for="amount" vxLabel>Amount</label>
            <input step=".01" type="number" vxInput [formField]="form.amount" />
            <vx-hint>Specify the transaction amount.</vx-hint>
          </vx-form-field>

          <vx-form-field class="w-full">
            <label for="issueDate" vxLabel>Issue Date</label>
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
          <label for="more" vxLabel> Create more transactions </label>
        </div>
        <button type="button" variant="outline" vx-button (click)="onCancel()">
          Cancel
        </button>
        <button
          type="submit"
          vx-button
          [disabled]="loading()"
          [loading]="loading()"
        >
          <vx-icon>add</vx-icon>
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
  private readonly dialogRef = inject<DialogRef<boolean>>(DialogRef);
  private readonly data = inject<CreateTransactionDialogData>(DIALOG_DATA);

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
