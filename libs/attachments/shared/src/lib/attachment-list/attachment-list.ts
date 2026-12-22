import {
  booleanAttribute,
  Component,
  computed,
  input,
  output,
} from '@angular/core';
import { Button } from '@vuestra/components/button';
import { EmptyState } from '@vuestra/components/empty-state';
import { Icon } from '@vuestra/components/icon';
import { MenuImports } from '@vuestra/components/menu';
import { ApiErrorBox } from '@vuestra/components/notification';
import { SkeletonDirective } from '@vuestra/components/skeleton';
import { ApiError } from '@vuestra/core/http';
import {
  provideI18nFeatureScope,
  TranslocoDirective,
} from '@vuestra/core/i18n';
import { DateFormatOptions, TranslocoDatePipe } from '@vuestra/core/l10n';
import { fileIcon, fileSize } from '../attachment-file';

/** Colors of the file type tile: PDFs red, images blue, others muted. */
function fileTile(mimeType: string): string {
  if (mimeType === 'application/pdf') {
    return 'bg-destructive/10 text-destructive';
  }
  return mimeType.startsWith('image/')
    ? 'bg-info/10 text-info'
    : 'bg-muted text-muted-foreground';
}

/** An attachment as shown by {@link AttachmentList}. */
export interface AttachmentListItem {
  id: string;
  displayName: string;
  mimeType: string;
  size: number;
  creator: string;
  created: string;
  /** Used as file name when downloading, falls back to the display name. */
  originalName?: string;
}

/**
 * Lists attachments; opening, downloading, removing and adding them is left
 * to the parent.
 *
 * @example
 * <attachment-list
 *   [attachments]="attachments()"
 *   [error]="query.error()"
 *   [loading]="query.isPending()"
 *   (add)="upload()"
 *   (download)="download($event)"
 *   (open)="open($event)"
 *   (remove)="remove($event)"
 * />
 */
@Component({
  selector: 'attachment-list',
  imports: [
    TranslocoDirective,
    ApiErrorBox,
    Button,
    EmptyState,
    Icon,
    MenuImports,
    SkeletonDirective,
    TranslocoDatePipe,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'attachments'">
      @if (error(); as error) {
        <vx-api-error-box [apiError]="error" />
      } @else if (loading()) {
        <div
          *vxSkeleton="true; repeat: 3; className: 'mb-2'; height: '48px'"
        ></div>
      } @else if (entries().length === 0 && uploading().length === 0) {
        @if (addable()) {
          <vx-empty-state
            size="small"
            [actionText]="t('add')"
            [text]="t('no-attachments-description')"
            [title]="t('no-attachments')"
            (actionClick)="add.emit()"
          />
        } @else {
          <p class="text-muted-foreground text-sm">
            {{ t('no-attachments') }}
          </p>
        }
      } @else {
        <ul class="flex flex-col">
          @for (entry of entries(); track entry.attachment.id) {
            @let attachment = entry.attachment;
            @let name = { name: attachment.displayName };
            <li class="flex items-center gap-3 py-1.5">
              <span
                aria-hidden="true"
                class="grid size-8 shrink-0 place-items-center rounded-md"
                [class]="entry.tile"
              >
                <vx-icon size="s">{{ entry.icon }}</vx-icon>
              </span>
              <div class="flex min-w-0 grow flex-col">
                <button
                  class="cursor-pointer truncate text-left text-sm font-medium hover:underline"
                  type="button"
                  [attr.aria-label]="t('open', name)"
                  [title]="attachment.displayName"
                  (click)="open.emit(attachment)"
                >
                  {{ attachment.displayName }}
                </button>
                <span class="text-muted-foreground truncate text-xs">
                  {{ entry.size }} ·
                  {{ attachment.created | translocoDate: dateOptions }}
                </span>
              </div>
              <button
                class="shrink-0"
                size="icon-xs"
                variant="none"
                vx-button
                [attr.aria-label]="t('actions', name)"
                [vxMenuTrigger]="menu"
              >
                <vx-icon size="s">more_horiz</vx-icon>
              </button>
              <vx-menu #menu="ngMenu">
                <ng-template ngMenuContent>
                  <button
                    value="open"
                    vxMenuItem
                    (click)="open.emit(attachment)"
                  >
                    <vx-icon size="s">open_in_new</vx-icon>
                    <span>{{ t('menu.open') }}</span>
                  </button>
                  <button
                    value="download"
                    vxMenuItem
                    (click)="download.emit(attachment)"
                  >
                    <vx-icon size="s">download</vx-icon>
                    <span>{{ t('menu.download') }}</span>
                  </button>
                  @if (removable()) {
                    <button
                      value="remove"
                      variant="destructive"
                      vxMenuItem
                      (click)="remove.emit(attachment)"
                    >
                      <vx-icon size="s">delete</vx-icon>
                      <span>{{ t('menu.remove') }}</span>
                    </button>
                  }
                </ng-template>
              </vx-menu>
            </li>
          }
          @for (name of uploading(); track $index) {
            <li class="flex items-center gap-3 py-1.5" role="status">
              <span
                aria-hidden="true"
                class="bg-muted text-muted-foreground grid size-8 shrink-0 place-items-center rounded-md"
              >
                <vx-icon class="animate-spin" size="s">
                  progress_activity
                </vx-icon>
              </span>
              <div class="flex min-w-0 grow flex-col">
                <span class="truncate text-sm font-medium" [title]="name">
                  {{ name }}
                </span>
                <span class="text-muted-foreground truncate text-xs">
                  {{ t('uploading') }}
                </span>
              </div>
            </li>
          }
        </ul>
      }
    </ng-container>
  `,
  providers: [
    provideI18nFeatureScope(
      'attachments',
      lang => import(`../../i18n/${lang}.json`)
    ),
  ],
})
export class AttachmentList {
  readonly attachments = input<readonly AttachmentListItem[]>([]);
  /** Names of the files being uploaded, shown below the attachments. */
  readonly uploading = input<readonly string[]>([]);
  readonly loading = input(false, { transform: booleanAttribute });
  readonly error = input<ApiError | null>(null);
  readonly removable = input(true, { transform: booleanAttribute });
  /**
   * Shows an empty state with an add action; without it, e.g. when the card
   * header has the add button, a single line.
   */
  readonly addable = input(true, { transform: booleanAttribute });

  readonly open = output<AttachmentListItem>();
  readonly download = output<AttachmentListItem>();
  readonly remove = output<AttachmentListItem>();
  readonly add = output<void>();

  protected readonly dateOptions: DateFormatOptions = { dateStyle: 'medium' };

  protected readonly entries = computed(() =>
    this.attachments().map(attachment => ({
      attachment,
      icon: fileIcon(attachment.mimeType),
      tile: fileTile(attachment.mimeType),
      size: fileSize(attachment.size),
    }))
  );
}
