import { Component, computed, inject, input, output } from '@angular/core';
import {
  AttachmentLoader,
  AttachmentViewer,
  ViewableAttachment,
} from '@eam-js/attachments/shared';
import { Button } from '@eam-js/components/button';
import { Icon } from '@eam-js/components/icon';
import { TabImports } from '@eam-js/components/tabs';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { DocumentDto } from '@eam-js/documents/api';
import { DocumentsRepository } from '@eam-js/documents/data-access';

@Component({
  selector: 'document-details',
  imports: [TranslocoDirective, Button, Icon, TabImports, AttachmentViewer],
  template: `
    <ng-container *transloco="let t; prefix: 'documents'">
      <div class="text-primary mb-2 flex items-center gap-2">
        <div class="flex flex-col gap-2 p-4">
          <h2>{{ document().displayName }}</h2>
        </div>

        <div class="divider h-px grow"></div>
        <button variant="none" vxButton (click)="closePanel.emit()">
          <vx-icon>close</vx-icon>
        </button>
      </div>

      <vx-tab-group stretchTabs="true">
        <vx-tab label="Details" value="details"> Details </vx-tab>
        <vx-tab label="Content" value="content">
          <ng-template ngTabContent>
            <attachment-viewer [attachment]="attachment()" [loader]="loader" />
          </ng-template>
        </vx-tab>
        <vx-tab label="Metadata" value="metadata"> Metadata </vx-tab>
        <vx-tab label="Notes" value="notes"> Notes </vx-tab>
        <vx-tab label="History" value="history"> History </vx-tab>
      </vx-tab-group>
    </ng-container>
  `,
})
export class DocumentDetails {
  private readonly repository = inject(DocumentsRepository);

  readonly document = input.required<DocumentDto>();

  readonly closePanel = output<void>();

  protected readonly attachment = computed<ViewableAttachment>(() => {
    const document = this.document();
    return { ...document, mimeType: document.fileType };
  });
  protected readonly loader: AttachmentLoader = attachment =>
    this.repository.download(attachment.id);
}
