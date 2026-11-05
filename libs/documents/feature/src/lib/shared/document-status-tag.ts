import { Component, computed, input } from '@angular/core';
import { AttachmentStatus } from '@vuestra/attachments/api';
import { Tag } from '@vuestra/components/tag';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { STATUS_VARIANTS } from '../model/document-meta';

/** The lifecycle status of a document as a colored tag. */
@Component({
  selector: 'document-status-tag',
  imports: [TranslocoDirective, Tag],
  template: `
    <vx-tag
      *transloco="let t; prefix: 'documents.status'"
      [variant]="variant()"
    >
      {{ t(status()) }}
    </vx-tag>
  `,
})
export class DocumentStatusTag {
  readonly status = input.required<AttachmentStatus>();

  protected readonly variant = computed(() => STATUS_VARIANTS[this.status()]);
}
