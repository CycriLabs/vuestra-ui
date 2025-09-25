import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatTabsModule } from '@angular/material/tabs';
import { AttachmentDto } from '@eam-js/attachments/api';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { DocumentViewer } from './document-viewer';

@Component({
  imports: [MatTabsModule, TranslocoDirective, DocumentViewer],
  selector: 'document-details',
  template: `
    <ng-container *transloco="let t; prefix: 'documents.sec-manager'">
      <div class="d-flex flex-column gap-2 p-4">
        <h2>{{ document().displayName }}</h2>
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
}
