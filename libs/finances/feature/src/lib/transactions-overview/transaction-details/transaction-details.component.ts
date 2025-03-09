import { HttpParams } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
  signal,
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
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { AttachmentsApiService } from '@eam-js/attachments/data-access';
import { DateTimeDisplayComponent } from '@eam-js/components/date-time-display';
import { SelectComponent } from '@eam-js/components/select';
import {
  AccountDto,
  TransactionDto,
  TransactionType,
  TransactionTypeNames,
} from '@eam-js/finances/api';
import { CategoriesApiService } from '@eam-js/finances/data-access';
import { map } from 'rxjs';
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
  #sanitizer = inject(DomSanitizer);

  accounts = input.required<AccountDto[]>();
  transaction = input.required<TransactionDto>();
  // attachments = input<AttachmentDto[]>();

  closePanel = output<void>();

  image = signal<SafeUrl | null>(null);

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

  #attachmentsService = inject(AttachmentsApiService);
  attachments = rxResource({
    defaultValue: [],
    request: () => ({
      transaction: this.transaction(),
    }),
    loader: ({ request }) =>
      this.#attachmentsService
        .read(
          new HttpParams({
            fromObject: {
              businessType: 'ACCOUNT_TRANSACTION',
              businessIdentifier: request.transaction.id,
            },
          }),
          {}
        )
        .pipe(map(response => response.data)),
  });

  download(id: string): void {
    this.#attachmentsService.download(id).subscribe(attachment => {
      const url = window.URL.createObjectURL(attachment);
      this.image.set(this.#sanitizer.bypassSecurityTrustUrl(url));
    });
  }
}
