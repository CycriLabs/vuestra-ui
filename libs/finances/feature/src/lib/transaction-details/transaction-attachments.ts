import {
  booleanAttribute,
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  signal,
} from '@angular/core';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { AttachmentDto } from '@vuestra/attachments/api';
import { AttachmentsApiService } from '@vuestra/attachments/data-access';
import { fileIcon, fileSize } from '@vuestra/attachments/shared';
import { Button } from '@vuestra/components/button';
import { Dialog } from '@vuestra/components/dialog';
import { Icon } from '@vuestra/components/icon';
import { ToastService } from '@vuestra/components/toast';
import { ApiError, injectQuery, QueryClient } from '@vuestra/core/http';
import { TranslocoDirective, TranslocoService } from '@vuestra/core/i18n';
import { AccountDto, TransactionDto } from '@vuestra/finances/api';
import { truthy } from '@vuestra/utilities/rxjs';
import { lastValueFrom } from 'rxjs';
import {
  AttachReceiptDialog,
  AttachReceiptDialogData,
} from '../attach-receipt-dialog';

const BUSINESS_TYPE = 'ACCOUNT_TRANSACTION';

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
          <vx-icon class="text-muted-foreground">{{ entry.icon }}</vx-icon>
          <div class="flex min-w-0 grow flex-col">
            <span class="truncate text-sm">
              {{ entry.attachment.displayName }}
            </span>
            <span class="text-muted-foreground text-xs">{{ entry.size }}</span>
          </div>
          @if (entry.image) {
            <button
              size="icon-s"
              variant="none"
              vx-button
              [attr.aria-label]="t('preview-attachment')"
              [attr.aria-pressed]="previewId() === entry.attachment.id"
              (click)="togglePreview(entry.attachment)"
            >
              <vx-icon>
                {{
                  previewId() === entry.attachment.id
                    ? 'visibility_off'
                    : 'visibility'
                }}
              </vx-icon>
            </button>
          }
          <button
            size="icon-s"
            variant="none"
            vx-button
            [attr.aria-label]="t('download-attachment')"
            (click)="download(entry.attachment)"
          >
            <vx-icon>download</vx-icon>
          </button>
        </div>
      } @empty {
        @if (!query.isLoading()) {
          <span class="text-muted-foreground text-xs">
            {{ t('no-attachments-description') }}
          </span>
        }
      }

      @if (preview(); as url) {
        <img alt="" class="w-full rounded-md border" [src]="url" />
      }

      @if (!readonly()) {
        <button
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
  private readonly sanitizer = inject(DomSanitizer);
  private readonly dialogService = inject(Dialog);
  private readonly toastService = inject(ToastService);
  private readonly transloco = inject(TranslocoService);
  private readonly queryClient = inject(QueryClient);
  private readonly service = inject(AttachmentsApiService);

  readonly transaction = input.required<TransactionDto>();
  readonly account = input<AccountDto>();
  /** Without the action to attach a receipt. */
  readonly readonly = input(false, { transform: booleanAttribute });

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
