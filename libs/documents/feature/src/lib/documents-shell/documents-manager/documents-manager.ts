import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { AttachmentDto } from '@eam-js/attachments/api';
import { PopoverModule } from '@eam-js/components/popover';
import { DocumentsStore } from './documents.store';

@Component({
  imports: [MatCardModule, PopoverModule],
  template: `
    <div class="d-flex flex-wrap gap-2">
      @for (document of documents.data()?.data || []; track document.id) {
        <mat-card appearance="outlined" [style.width.px]="'200'">
          <mat-card-content>
            <div>{{ document.displayName }}</div>
          </mat-card-content>
          <mat-card-actions>
            <button (click)="onOpen(document)">Open</button>
            <button
              [eamxPopoverTriggerFor]="documentPopover"
              [eamxPopoverTriggerData]="{ document }"
              (eamxPopoverOpened)="onPreview(document)"
              (eamxPopoverClosed)="image.set(null)"
            >
              Preview
            </button>
          </mat-card-actions>
        </mat-card>
      }
    </div>

    <ng-template #documentPopover let-document>
      @if (image()) {
        <div class="d-flex justify-content-center">
          <img [src]="image()" class="w-100" alt="Attachment" />
        </div>
      }
    </ng-template>
  `,
  selector: 'documents-manager',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [DocumentsStore],
})
export class DocumentsManager {
  private readonly documentsStore = inject(DocumentsStore);
  private readonly sanitizer = inject(DomSanitizer);

  protected readonly documents = this.documentsStore.documentsQuery;
  protected readonly image = signal<SafeUrl | null>(null);

  protected onOpen(document: AttachmentDto): void {
    // this.documentsStore.openDocument(document);
  }

  protected onPreview(document: AttachmentDto): void {
    // this.documentsStore.previewDocument(document);
    this.documentsStore.loadDocument(document).subscribe(image => {
      const url = window.URL.createObjectURL(image);
      this.image.set(this.sanitizer.bypassSecurityTrustUrl(url));
    });
  }
}
