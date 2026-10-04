import {
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  signal,
} from '@angular/core';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { AttachmentDto } from '@eam-js/attachments/api';
import { AttachmentsApiService } from '@eam-js/attachments/data-access';
import { Button } from '@eam-js/components/button';
import { Dialog } from '@eam-js/components/dialog';
import { Icon } from '@eam-js/components/icon';
import { ToastService } from '@eam-js/components/toast';
import { ApiError, injectQuery, QueryClient } from '@eam-js/core/http';
import { TranslocoDirective, TranslocoService } from '@eam-js/core/i18n';
import { AccountDto, TransactionDto } from '@eam-js/finances/api';
import { truthy } from '@eam-js/utilities/rxjs';
import { lastValueFrom } from 'rxjs';
import {
  AttachReceiptDialog,
  AttachReceiptDialogData,
} from '../attach-receipt-dialog';

const BUSINESS_TYPE = 'ACCOUNT_TRANSACTION';

function fileIcon(fileType: string): string {
  if (fileType.startsWith('image/')) {
    return 'image';
  }
  return fileType === 'application/pdf' ? 'picture_as_pdf' : 'attach_file';
}

function fileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  const kilobytes = bytes / 1024;
  return kilobytes < 1024
    ? `${Math.round(kilobytes)} KB`
    : `${(kilobytes / 1024).toFixed(1)} MB`;
}

/**
 * Attachments of a transaction, e.g. receipts. Images are previewed inline,
 * other files are downloaded.
 */
@Component({
  selector: 'transaction-attachments',
  imports: [Button, Icon, TranslocoDirective],
  template: `
    <div
      *transloco="let t; prefix: 'finances.sec-transactions'"
      class="flex flex-col gap-2"
    >
      @for (entry of entries(); track entry.attachment.id) {
        <div class="flex items-center gap-2">
          <eamx-icon class="text-on-muted">{{ entry.icon }}</eamx-icon>
          <div class="flex min-w-0 grow flex-col">
            <span class="eamx-text-sm truncate">
              {{ entry.attachment.displayName }}
            </span>
            <span class="eamx-text-muted-xs">{{ entry.size }}</span>
          </div>
          @if (entry.image) {
            <button
              eamx-button
              size="icon-s"
              variant="none"
              [attr.aria-label]="t('preview-attachment')"
              [attr.aria-pressed]="previewId() === entry.attachment.id"
              (click)="togglePreview(entry.attachment)"
            >
              <eamx-icon>
                {{
                  previewId() === entry.attachment.id
                    ? 'visibility_off'
                    : 'visibility'
                }}
              </eamx-icon>
            </button>
          }
          <button
            eamx-button
            size="icon-s"
            variant="none"
            [attr.aria-label]="t('download-attachment')"
            (click)="download(entry.attachment)"
          >
            <eamx-icon>download</eamx-icon>
          </button>
        </div>
      } @empty {
        @if (!query.isLoading()) {
          <span class="eamx-text-muted-xs">
            {{ t('no-attachments-description') }}
          </span>
        }
      }

      @if (preview(); as url) {
        <img alt="" class="w-full rounded-md border" [src]="url" />
      }

      <button
        class="self-start"
        eamx-button
        size="sm"
        variant="outline"
        (click)="attachReceipt()"
      >
        <eamx-icon>attach_file</eamx-icon>
        {{ t('attach-receipt') }}
      </button>
    </div>
  `,
})
export class TransactionAttachments {
  private readonly sanitizer = inject(DomSanitizer);
  private readonly dialogService = inject(Dialog);
  private readonly toastService = inject(ToastService);
  private readonly transloco = inject(TranslocoService);
  private readonly queryClient = inject(QueryClient);
  private readonly service = inject(AttachmentsApiService);

  readonly transaction = input.required<TransactionDto>();
  readonly account = input<AccountDto>();

  private readonly queryKey = computed(() => [
    'attachments',
    BUSINESS_TYPE,
    this.transaction().id,
  ]);
  protected readonly query = injectQuery(() => ({
    queryKey: this.queryKey(),
    queryFn: () =>
      lastValueFrom(
        this.service.read({
          businessType: BUSINESS_TYPE,
          businessIdentifier: this.transaction().id,
        })
      ),
  }));
  protected readonly entries = computed(() =>
    (this.query.data()?.data ?? []).map(attachment => ({
      attachment,
      icon: fileIcon(attachment.fileType),
      size: fileSize(attachment.size),
      image: attachment.fileType.startsWith('image/'),
    }))
  );

  protected readonly previewId = signal<string | null>(null);
  protected readonly preview = signal<SafeUrl | null>(null);
  private objectUrl: string | null = null;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.closePreview());
  }

  togglePreview(attachment: AttachmentDto) {
    if (this.previewId() === attachment.id) {
      this.closePreview();
      return;
    }
    this.load(attachment, url => {
      this.closePreview();
      this.objectUrl = url;
      this.previewId.set(attachment.id);
      this.preview.set(this.sanitizer.bypassSecurityTrustUrl(url));
    });
  }

  download(attachment: AttachmentDto) {
    this.load(attachment, url => {
      const link = document.createElement('a');
      link.href = url;
      link.download = attachment.originalName || attachment.displayName;
      link.click();
      URL.revokeObjectURL(url);
    });
  }

  attachReceipt() {
    this.dialogService
      .open<boolean, AttachReceiptDialogData>(AttachReceiptDialog, {
        data: { account: this.account(), transaction: this.transaction() },
      })
      .closed.pipe(truthy())
      .subscribe(() =>
        this.queryClient.invalidateQueries({ queryKey: this.queryKey() })
      );
  }

  private load(attachment: AttachmentDto, use: (url: string) => void) {
    this.service.download(attachment.id).subscribe({
      next: blob => use(URL.createObjectURL(blob)),
      error: (error: ApiError) =>
        this.toastService.error({
          title: this.transloco.translate('finances.errors.load-attachment'),
          message: error.message,
        }),
    });
  }

  private closePreview() {
    if (this.objectUrl) {
      URL.revokeObjectURL(this.objectUrl);
      this.objectUrl = null;
    }
    this.previewId.set(null);
    this.preview.set(null);
  }
}
