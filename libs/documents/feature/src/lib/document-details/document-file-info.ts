import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { fileSize } from '@vuestra/attachments/shared';
import {
  AttributeComponent,
  AttributeListComponent,
} from '@vuestra/components/attribute-list';
import { DateTimeDisplayComponent } from '@vuestra/components/date-time-display';
import { Icon } from '@vuestra/components/icon';
import { injectQuery } from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { DocumentDto } from '@vuestra/documents/api';
import { DocumentsRepository } from '@vuestra/documents/data-access';

/** Maximum number of documents with the same content that are listed. */
const MAX_DUPLICATES = 20;

/**
 * The file of a document: name, type, size, upload and checksum, and other
 * documents with the same content.
 */
@Component({
  selector: 'document-file-info',
  imports: [
    RouterLink,
    TranslocoDirective,
    AttributeComponent,
    AttributeListComponent,
    DateTimeDisplayComponent,
    Icon,
  ],
  template: `
    <div
      *transloco="let t; prefix: 'documents.details.info'"
      class="flex flex-col gap-3"
    >
      <vx-attribute-list class="text-sm">
        <vx-attribute [key]="t('original-name')">
          <span class="break-all">{{ document().originalName }}</span>
        </vx-attribute>
        <vx-attribute [key]="t('file-type')">
          {{ document().fileType }}
        </vx-attribute>
        <vx-attribute [key]="t('size')">{{ size() }}</vx-attribute>
        <vx-attribute [key]="t('version')">
          {{ document().version }}
        </vx-attribute>
        <vx-attribute [key]="t('created')">
          <span class="flex flex-wrap gap-1">
            <vx-date-time [date]="document().created" />
            · {{ document().creator }}
          </span>
        </vx-attribute>
        <vx-attribute [key]="t('updated')">
          <vx-date-time [date]="document().updated" />
        </vx-attribute>
        @if (document().contentHash; as hash) {
          <vx-attribute [key]="t('hash')">
            <code class="text-xs break-all" [title]="hash">{{ hash }}</code>
          </vx-attribute>
        }
      </vx-attribute-list>

      @if (duplicates().length) {
        <section
          class="border-warning bg-warning-200 flex flex-col gap-1 rounded-md border p-3"
          role="status"
          [attr.aria-label]="t('duplicates')"
        >
          <span class="flex items-center gap-2 text-sm font-medium">
            <vx-icon size="s">content_copy</vx-icon>
            {{ t('duplicates') }}
          </span>
          <span class="text-muted-foreground text-sm">{{
            t('duplicates-text')
          }}</span>
          <ul class="flex flex-col gap-1">
            @for (duplicate of duplicates(); track duplicate.id) {
              <li>
                <a
                  class="text-primary text-sm hover:underline"
                  queryParamsHandling="merge"
                  [queryParams]="{ document: duplicate.id }"
                  [routerLink]="[]"
                >
                  {{ duplicate.displayName }}
                </a>
              </li>
            }
          </ul>
        </section>
      }
    </div>
  `,
})
export class DocumentFileInfo {
  private readonly repository = inject(DocumentsRepository);

  readonly document = input.required<DocumentDto>();

  protected readonly size = computed(() => fileSize(this.document().size));

  private readonly duplicatesQuery = injectQuery(() => {
    const hash = this.document().contentHash ?? '';
    return {
      ...this.repository.documents({ contentHash: hash, $top: MAX_DUPLICATES }),
      enabled: !!hash,
    };
  });
  protected readonly duplicates = computed(() =>
    (this.duplicatesQuery.data()?.data ?? []).filter(
      candidate => candidate.id !== this.document().id
    )
  );
}
