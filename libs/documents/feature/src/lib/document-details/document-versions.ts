import { Component, computed, inject, input } from '@angular/core';
import { AttachmentStatus } from '@vuestra/attachments/api';
import { fileSize } from '@vuestra/attachments/shared';
import { Button } from '@vuestra/components/button';
import { DateTimeDisplayComponent } from '@vuestra/components/date-time-display';
import { Icon } from '@vuestra/components/icon';
import { ApiErrorBox } from '@vuestra/components/notification';
import { SkeletonDirective } from '@vuestra/components/skeleton';
import { Tag } from '@vuestra/components/tag';
import { Tooltip } from '@vuestra/components/tooltip';
import { injectQuery } from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { DocumentDto, DocumentVersionDto } from '@vuestra/documents/api';
import { DocumentsRepository } from '@vuestra/documents/data-access';
import { DocumentsActions } from '../state/documents-actions';

/**
 * The current and the previous versions of a document, newest first. Each
 * version can be downloaded; a new version can be uploaded and a previous one
 * restored, unless the document is in the trash.
 */
@Component({
  selector: 'document-versions',
  imports: [
    TranslocoDirective,
    Button,
    DateTimeDisplayComponent,
    Icon,
    ApiErrorBox,
    SkeletonDirective,
    Tag,
    Tooltip,
  ],
  template: `
    <div
      *transloco="let t; prefix: 'documents.details.versions'"
      class="flex flex-col gap-3"
    >
      <div class="flex items-center gap-2">
        <span class="text-muted-foreground grow text-sm">
          {{ t('count', { count: document().version }) }}
        </span>
        @if (canChange()) {
          <button
            size="sm"
            variant="outline"
            vx-button
            (click)="actions.uploadVersion(document())"
          >
            <vx-icon size="s">upload</vx-icon>
            {{ t('upload') }}
          </button>
        }
      </div>

      @if (versionsQuery.isError()) {
        <vx-api-error-box [query]="versionsQuery" />
      }

      <ol
        class="flex flex-col divide-y rounded-md border"
        [attr.aria-label]="t('label')"
      >
        <li class="flex items-center gap-3 p-3">
          <span class="w-10 font-medium tabular-nums">
            v{{ document().version }}
          </span>
          <div class="flex min-w-0 grow flex-col">
            <span class="truncate text-sm">{{ document().originalName }}</span>
            <span class="text-muted-foreground flex gap-1 text-xs">
              {{ size(document().size) }} ·
              <vx-date-time
                [date]="document().contentCreated ?? document().created"
              />
              @if (document().contentCreator; as creator) {
                · {{ creator }}
              }
            </span>
          </div>
          <vx-tag variant="success">{{ t('current') }}</vx-tag>
          <button
            size="icon-s"
            variant="none"
            vx-button
            [attr.aria-label]="t('download', { version: document().version })"
            (click)="actions.download(document())"
          >
            <vx-icon size="s">download</vx-icon>
          </button>
        </li>

        @if (versionsQuery.isPending()) {
          <li class="p-3">
            <ng-container *vxSkeleton="true; height: '40px'" />
          </li>
        }
        @for (version of versions(); track version.id) {
          <li class="flex items-center gap-3 p-3">
            <span class="text-muted-foreground w-10 tabular-nums">
              v{{ version.version }}
            </span>
            <div class="flex min-w-0 grow flex-col">
              <span class="truncate text-sm">{{ version.originalName }}</span>
              <span class="text-muted-foreground flex gap-1 text-xs">
                {{ size(version.size) }} ·
                <vx-date-time [date]="version.created" />
                · {{ version.creator }}
              </span>
            </div>
            @if (canChange()) {
              <button
                size="icon-s"
                variant="none"
                vx-button
                [attr.aria-label]="
                  t('restore-label', { version: version.version })
                "
                [disabled]="actions.pending()"
                [vxTooltip]="t('restore')"
                (click)="actions.restoreVersion(document(), version)"
              >
                <vx-icon size="s">restore</vx-icon>
              </button>
            }
            <button
              size="icon-s"
              variant="none"
              vx-button
              [attr.aria-label]="t('download', { version: version.version })"
              (click)="download(version)"
            >
              <vx-icon size="s">download</vx-icon>
            </button>
          </li>
        }
      </ol>

      @if (versionsQuery.isSuccess() && versions().length === 0) {
        <p class="text-muted-foreground text-sm">{{ t('none') }}</p>
      }
    </div>
  `,
})
export class DocumentVersions {
  protected readonly actions = inject(DocumentsActions);
  private readonly repository = inject(DocumentsRepository);

  readonly document = input.required<DocumentDto>();

  protected readonly versionsQuery = injectQuery(() =>
    this.repository.versions(this.document().id)
  );
  protected readonly versions = computed(
    () => this.versionsQuery.data()?.data ?? []
  );
  protected readonly canChange = computed(
    () => this.document().status !== AttachmentStatus.DELETED
  );

  protected size(bytes: number) {
    return fileSize(bytes);
  }

  protected download(version: DocumentVersionDto) {
    this.actions.downloadVersion(this.document(), version);
  }
}
