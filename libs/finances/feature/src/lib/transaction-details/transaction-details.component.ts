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
import { LabelComponent } from '@eam-js/components/label';
import { SelectComponent } from '@eam-js/components/select';
import { ToastService } from '@eam-js/components/toast';
import { HttpError } from '@eam-js/core/http';
import { createPayload } from '@eam-js/core/processes';
import {
  AccountDto,
  TransactionDto,
  TransactionType,
  TransactionTypeNames,
} from '@eam-js/finances/api';
import {
  AccountTransactionsApiService,
  CategoriesApiService,
} from '@eam-js/finances/data-access';
import { TransactionAmountComponent } from '@eam-js/finances/ui';
import { map } from 'rxjs';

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
    LabelComponent,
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
  #toastService = inject(ToastService);
  #service = inject(AccountTransactionsApiService);

  accounts = input.required<AccountDto[]>();
  transaction = input.required<TransactionDto>();
  transactionUpdate = input<(transaction: TransactionDto) => void>();
  // attachments = input<AttachmentDto[]>();

  closePanel = output<void>();

  image = signal<SafeUrl | null>(null);

  selectedAccount = computed(() =>
    this.accounts().find(account => account.id === this.transaction().accountId)
  );
  // TODO: do not use hard-coded colors here
  statusColor = computed(() =>
    this.transaction().status == 'FINAL' ? '#09aa0f' : '#f0ad4e'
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

  apply() {
    const account = this.selectedAccount();
    if (account) {
      this.#service
        .applyDraftTransaction(
          account.id,
          createPayload({ transactionId: this.transaction().id })
        )
        .subscribe({
          next: transaction => {
            if (this.transactionUpdate()) {
              this.transactionUpdate()!(transaction);
            }
          },
          error: (error: HttpError) =>
            this.#toastService.error({
              title: 'Transaction not applied',
              message: error.message,
            }),
        });
    }
  }

  discard() {
    const account = this.selectedAccount();
    if (account) {
      this.#service
        .discardDraftTransaction(
          account.id,
          createPayload({ transactionId: this.transaction().id })
        )
        .subscribe(transaction => {
          if (this.transactionUpdate()) {
            this.transactionUpdate()!(transaction);
          }
        });
    }
  }
}
