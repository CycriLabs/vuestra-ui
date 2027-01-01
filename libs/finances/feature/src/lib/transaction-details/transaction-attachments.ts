import {
  booleanAttribute,
  Component,
  computed,
  inject,
  input,
} from '@angular/core';
import { HasPermission } from '@vuestra/access/shared';
import {
  AttachmentList,
  AttachmentListItem,
  AttachmentLoader,
  AttachmentViewerDialog,
  AttachmentViewerDialogData,
  saveFile,
} from '@vuestra/attachments/shared';
import { Button } from '@vuestra/components/button';
import { Dialog } from '@vuestra/components/dialog';
import { Icon } from '@vuestra/components/icon';
import { ToastService } from '@vuestra/components/toast';
import { ApiError, injectQuery } from '@vuestra/core/http';
import { TranslocoDirective, TranslocoService } from '@vuestra/core/i18n';
import { TransactionDto } from '@vuestra/finances/api';
import {
  ACCOUNT_TRANSACTIONS_KEYS,
  AccountTransactionsApiService,
} from '@vuestra/finances/data-access';
import { lastValueFrom } from 'rxjs';
import {
  AttachReceiptDialog,
  AttachReceiptDialogData,
} from '../attach-receipt-dialog';
import { injectReceiptErrors } from '../receipt-errors';

/**
 * The receipts of a transaction, to preview and download them. A transaction
 * has at most one receipt, so another one can only be attached without one.
 */
@Component({
  selector: 'transaction-attachments',
  imports: [AttachmentList, Button, HasPermission, Icon, TranslocoDirective],
  template: `
    <div
      *transloco="let t; prefix: 'finances.sec-transactions'"
      class="flex flex-col gap-2"
    >
      <attachment-list
        [addable]="false"
        [attachments]="receipts()"
        [error]="query.error()"
        [loading]="query.isPending()"
        [removable]="false"
        (download)="download($event)"
        (open)="open($event)"
      />

      @if (canAttach()) {
        <button
          *hasPermission="'ai-nexus.receipts.parse'"
          class="self-start"
          size="sm"
          variant="outline"
          vx-button
          (click)="attachReceipt()"
        >
          <vx-icon>attach_file</vx-icon>
          {{ t('attach-receipt') }}
        </button>
      }
    </div>
  `,
})
export class TransactionAttachments {
  readonly transaction = input.required<TransactionDto>();
  /** Without the action to attach a receipt. */
  readonly readonly = input(false, { transform: booleanAttribute });

  private readonly dialogService = inject(Dialog);
  private readonly toastService = inject(ToastService);
  private readonly transloco = inject(TranslocoService);
  private readonly service = inject(AccountTransactionsApiService);
  private readonly receiptErrors = injectReceiptErrors();

  protected readonly query = injectQuery(() => {
    const { accountId, id } = this.transaction();
    return {
      queryKey: ACCOUNT_TRANSACTIONS_KEYS.receipts(accountId, id),
      queryFn: () => lastValueFrom(this.service.readReceipts(accountId, id)),
    };
  });
  protected readonly receipts = computed<AttachmentListItem[]>(() =>
    (this.query.data()?.data ?? []).map(receipt => ({
      ...receipt,
      originalName: receipt.originalName ?? undefined,
    }))
  );
  /** Unknown until the receipts are loaded. */
  protected readonly canAttach = computed(
    () =>
      !this.readonly() && this.query.isSuccess() && this.receipts().length === 0
  );

  open(attachment: AttachmentListItem) {
    this.dialogService.open<void, AttachmentViewerDialogData>(
      AttachmentViewerDialog,
      {
        data: { attachment, loader: this.loader() },
        width: '960px',
        maxWidth: '96vw',
      }
    );
  }

  download(attachment: AttachmentListItem) {
    this.loader()(attachment).subscribe({
      next: blob =>
        saveFile(blob, attachment.originalName || attachment.displayName),
      error: (error: ApiError) =>
        this.toastService.error({
          title: this.transloco.translate('finances.errors.load-attachment'),
          message: error.message,
        }),
    });
  }

  attachReceipt() {
    this.dialogService.open<boolean, AttachReceiptDialogData>(
      AttachReceiptDialog,
      { data: { transaction: this.transaction() } }
    );
  }

  /** Loads receipts of the current transaction, also after it changed. */
  private loader(): AttachmentLoader {
    const { accountId, id } = this.transaction();
    return attachment =>
      this.service
        .downloadReceipt(accountId, id, attachment.id)
        .pipe(this.receiptErrors.download());
  }
}
