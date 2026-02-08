import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import { AttachmentDto } from '@eam-js/attachments/api';
import { Button } from '@eam-js/components/button';
import { Icon } from '@eam-js/components/icon';
import { TabImports } from '@eam-js/components/tabs';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { DocumentViewer } from './document-viewer';

@Component({
  selector: 'document-details',
  imports: [TranslocoDirective, Button, Icon, TabImports, DocumentViewer],
  template: `
    <ng-container *transloco="let t; prefix: 'documents.sec-manager'">
      <div class="text-primary mb-2 flex items-center gap-2">
        <div class="flex flex-col gap-2 p-4">
          <h2>{{ document().displayName }}</h2>
        </div>

        <div class="divider h-px grow"></div>
        <button eamxButton variant="none" (click)="closePanel.emit()">
          <eamx-icon>close</eamx-icon>
        </button>
      </div>

      <eamx-tab-group stretchTabs="true">
        <eamx-tab value="details" [label]="'Details'"> Details </eamx-tab>
        <eamx-tab value="content" [label]="'Content'">
          <ng-template ngTabContent>
            <document-viewer [document]="document()" />
          </ng-template>
        </eamx-tab>
        <eamx-tab value="metadata" [label]="'Metadata'"> Metadata </eamx-tab>
        <eamx-tab value="notes" [label]="'Notes'"> Notes </eamx-tab>
        <eamx-tab value="history" [label]="'History'"> History </eamx-tab>
      </eamx-tab-group>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DocumentDetails {
  readonly document = input.required<AttachmentDto>();

  readonly closePanel = output<void>();
}
