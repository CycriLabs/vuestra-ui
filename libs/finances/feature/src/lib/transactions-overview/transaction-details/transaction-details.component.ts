import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
} from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { MatIconButton } from '@angular/material/button';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDivider } from '@angular/material/divider';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { DateTimeDisplayComponent } from '@eam-js/components/date-time-display';
import { SelectComponent } from '@eam-js/components/select';
import {
  AccountDto,
  TransactionDto,
  TransactionType,
  TransactionTypeNames,
} from '@eam-js/finances/api';
import { CategoriesApiService } from '@eam-js/finances/data-access';
import { TransactionAmountComponent } from '../../ui/transaction-amount/transaction-amount.component';

@Component({
  imports: [
    FormsModule,
    MatDatepickerModule,
    MatDivider,
    MatFormField,
    MatIconButton,
    MatIcon,
    MatInput,
    MatLabel,
    DateTimeDisplayComponent,
    SelectComponent,
    TransactionAmountComponent,
  ],
  selector: 'transaction-details',
  templateUrl: './transaction-details.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideNativeDateAdapter()],
})
export class TransactionDetailsComponent {
  accounts = input.required<AccountDto[]>();
  transaction = input.required<TransactionDto>();

  closePanel = output<void>();

  selectedAccount = computed(() =>
    this.accounts().find(account => account.id === this.transaction().accountId)
  );
  transactionItems = computed(() => this.transaction().items || []);
  typeOptions = Object.values(TransactionType).map(type => ({
    value: type,
    label: TransactionTypeNames[type],
  }));

  // TODO: rework this part
  #categoriesService = inject(CategoriesApiService);
  categories = rxResource({
    loader: () => this.#categoriesService.read({}),
  });
}
