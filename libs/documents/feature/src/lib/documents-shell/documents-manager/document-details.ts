import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import { MatTabsModule } from '@angular/material/tabs';
import { AttachmentDto } from '@eam-js/attachments/api';
import { Button } from '@eam-js/components/button';
import { Icon } from '@eam-js/components/icon';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { DocumentViewer } from './document-viewer';

@Component({
  selector: 'document-details',
  imports: [MatTabsModule, TranslocoDirective, Button, Icon, DocumentViewer],
  template: `
    <ng-container *transloco="let t; prefix: 'documents.sec-manager'">
      <div class="mat-text-primary mb-2 flex items-center gap-2">
        <div class="flex flex-col gap-2 p-4">
          <h2>{{ document().displayName }}</h2>
        </div>

        <div class="divider h-px grow"></div>
        <button eamxButton variant="none" (click)="closePanel.emit()">
          <eamx-icon>close</eamx-icon>
        </button>
      </div>

      <mat-tab-group>
        <mat-tab label="Details"> Details </mat-tab>
        <mat-tab label="Content">
          <ng-template matTabContent>
            <document-viewer [document]="document()" />
          </ng-template>
        </mat-tab>
        <mat-tab label="Metadata"> Metadata </mat-tab>
        <mat-tab label="Notes"> Notes </mat-tab>
        <mat-tab label="History"> History </mat-tab>
      </mat-tab-group>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DocumentDetails {
  readonly document = input.required<AttachmentDto>();

  readonly closePanel = output<void>();
}
