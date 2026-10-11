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
        <button variant="none" vxButton (click)="closePanel.emit()">
          <vx-icon>close</vx-icon>
        </button>
      </div>

      <vx-tab-group stretchTabs="true">
        <vx-tab value="details" [label]="'Details'"> Details </vx-tab>
        <vx-tab value="content" [label]="'Content'">
          <ng-template ngTabContent>
            <document-viewer [document]="document()" />
          </ng-template>
        </vx-tab>
        <vx-tab value="metadata" [label]="'Metadata'"> Metadata </vx-tab>
        <vx-tab value="notes" [label]="'Notes'"> Notes </vx-tab>
        <vx-tab value="history" [label]="'History'"> History </vx-tab>
      </vx-tab-group>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DocumentDetails {
  readonly document = input.required<AttachmentDto>();

  readonly closePanel = output<void>();
}
