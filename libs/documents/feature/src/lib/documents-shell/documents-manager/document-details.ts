import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import { MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { AttachmentDto } from '@eam-js/attachments/api';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { DocumentViewer } from './document-viewer';

@Component({
  imports: [
    MatIconButton,
    MatIcon,
    MatTabsModule,
    TranslocoDirective,
    DocumentViewer,
  ],
  selector: 'document-details',
  template: `
    <ng-container *transloco="let t; prefix: 'documents.sec-manager'">
      <div class="d-flex align-items-center gap-2 mat-text-primary mb-2">
        <div class="d-flex flex-column gap-2 p-4">
          <h2>{{ document().displayName }}</h2>
        </div>

        <div class="flex-grow-1 h-px divider"></div>
        <button mat-icon-button (click)="closePanel.emit()">
          <mat-icon>close</mat-icon>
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
