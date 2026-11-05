import {
  booleanAttribute,
  Component,
  computed,
  input,
  output,
} from '@angular/core';
import { Button } from '@vuestra/components/button';
import { DateTimeDisplayComponent } from '@vuestra/components/date-time-display';
import { EmptyState } from '@vuestra/components/empty-state';
import { Icon } from '@vuestra/components/icon';
import { ApiErrorBox } from '@vuestra/components/notification';
import { SkeletonDirective } from '@vuestra/components/skeleton';
import { ApiError } from '@vuestra/core/http';
import {
  provideI18nFeatureScope,
  TranslocoDirective,
} from '@vuestra/core/i18n';
import { PersonAvatarLazy } from '@vuestra/persons/shared';
import { fileIcon, fileSize } from '../attachment-file';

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
    DateTimeDisplayComponent,
    EmptyState,
    Icon,
    PersonAvatarLazy,
    SkeletonDirective,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'attachments'">
      @if (error(); as error) {
        <vx-api-error-box [apiError]="error" />
      } @else if (loading()) {
        <div
          *vxSkeleton="true; repeat: 3; className: 'mb-2'; height: '48px'"
        ></div>
      } @else if (entries().length === 0) {
        <vx-empty-state
          size="small"
          [actionText]="t('add')"
          [text]="t('no-attachments-description')"
          [title]="t('no-attachments')"
          (actionClick)="add.emit()"
        />
      } @else {
        <ul class="flex flex-col divide-y">
          @for (entry of entries(); track entry.attachment.id) {
            @let attachment = entry.attachment;
            @let name = { name: attachment.displayName };
            <li class="flex items-center gap-3 py-2">
              <vx-icon class="text-muted-foreground">{{ entry.icon }}</vx-icon>
              <div class="flex min-w-0 grow flex-col">
                <span class="truncate text-sm">
                  {{ attachment.displayName }}
                </span>
                <span
                  class="text-muted-foreground flex items-center gap-1 text-xs"
                >
                  {{ entry.size }} ·
                  <vx-date-time [date]="attachment.created" />
                </span>
              </div>
              <person-avatar-lazy [personId]="attachment.creator" />
              <button
                size="icon-s"
                variant="none"
                vx-button
                [attr.aria-label]="t('open', name)"
                (click)="open.emit(attachment)"
              >
                <vx-icon>open_in_new</vx-icon>
              </button>
              <button
                size="icon-s"
                variant="none"
                vx-button
                [attr.aria-label]="t('download', name)"
                (click)="download.emit(attachment)"
              >
                <vx-icon>download</vx-icon>
              </button>
              @if (removable()) {
                <button
                  size="icon-s"
                  variant="none"
                  vx-button
                  [attr.aria-label]="t('remove', name)"
                  (click)="remove.emit(attachment)"
                >
                  <vx-icon>delete</vx-icon>
                </button>
              }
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
  readonly loading = input(false, { transform: booleanAttribute });
  readonly error = input<ApiError | null>(null);
  readonly removable = input(true, { transform: booleanAttribute });

  readonly open = output<AttachmentListItem>();
  readonly download = output<AttachmentListItem>();
  readonly remove = output<AttachmentListItem>();
  readonly add = output<void>();

  protected readonly entries = computed(() =>
    this.attachments().map(attachment => ({
      attachment,
      icon: fileIcon(attachment.mimeType),
      size: fileSize(attachment.size),
    }))
  );
}
