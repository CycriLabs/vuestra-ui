import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { AttachmentDto } from '@eam-js/attachments/api';
import { HeadingActionsPortalComponent } from '@eam-js/components/heading';
import { NotificationComponent } from '@eam-js/components/notification';
import { PopoverModule } from '@eam-js/components/popover';
import { SidePanelComponent } from '@eam-js/components/side-panel';
import { ToastService } from '@eam-js/components/toast';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { truthy } from '@eam-js/utilities/rxjs';
import { UploadDocumentDialog } from '../../upload-document-dialog';
import { DocumentDetails } from './document-details';
import { DocumentsStore } from './documents.store';

@Component({
  selector: 'documents-manager',
  imports: [
    MatCardModule,
    MatButton,
    MatDialogModule,
    MatIcon,
    MatPaginator,
    HeadingActionsPortalComponent,
    NotificationComponent,
    PopoverModule,
    SidePanelComponent,
    TranslocoDirective,
    DocumentDetails,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'documents.sec-manager'">
      <eamx-heading-actions-portal id="documents-shell-actions__portal">
        <button mat-flat-button (click)="uploadDocument()">
          <mat-icon>add</mat-icon> {{ t('upload-document') }}
        </button>
      </eamx-heading-actions-portal>

      @if (documentsError()) {
        <eamx-notification type="error">
          {{ documentsError() }}
        </eamx-notification>
      } @else {
        <div>
          <mat-paginator
            [length]="totalCount()"
            [pageIndex]="pageIndex()"
            [pageSize]="pageSize()"
            [pageSizeOptions]="[5, 10, 25, 100]"
            (page)="onPage($event)"
          />
        </div>

        <div class="d-flex flex-wrap gap-2">
          @for (document of documents.data()?.data || []; track document.id) {
            <mat-card appearance="outlined" [style.width.px]="'200'">
              <mat-card-content>
                <div>{{ document.displayName }}</div>
              </mat-card-content>
              <mat-card-actions>
                <button (click)="onOpen(document)">
                  {{ t('open-document') }}
                </button>
                <button
                  [eamxPopoverTriggerData]="{ document }"
                  [eamxPopoverTriggerFor]="documentPopover"
                  (eamxPopoverClosed)="image.set(null)"
                  (eamxPopoverOpened)="onPreview(document)"
                >
                  {{ t('preview-document') }}
                </button>
              </mat-card-actions>
            </mat-card>
          }
        </div>
      }

      <eamx-side-panel
        position="right"
        [opened]="!!selectedDocument()"
        [width]="1024"
      >
        @if (selectedDocument(); as document) {
          <document-details
            [document]="document"
            (closePanel)="deselectEntity()"
          />
        }
      </eamx-side-panel>

      <ng-template #documentPopover let-document>
        @if (image()) {
          <div class="d-flex justify-content-center">
            <img alt="Attachment" class="w-100" [src]="image()" />
          </div>
        }
      </ng-template>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [DocumentsStore],
})
export class DocumentsManager {
  private readonly documentsStore = inject(DocumentsStore);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly dialogService = inject(MatDialog);
  private readonly toastService = inject(ToastService);

  protected readonly documents = this.documentsStore.documentsQuery;
  protected readonly documentsError = this.documentsStore.error;
  protected readonly totalCount = this.documentsStore.totalCount;
  protected readonly pageIndex = this.documentsStore.pageIndex;
  protected readonly pageSize = this.documentsStore.pageSize;
  protected readonly image = signal<SafeUrl | null>(null);
  protected readonly selectedDocument = this.documentsStore.selectedEntity;

  protected uploadDocument() {
    this.dialogService
      .open<UploadDocumentDialog, void, boolean>(UploadDocumentDialog)
      .afterClosed()
      .pipe(truthy())
      .subscribe(() => {
        this.toastService.success({
          message: 'documents.sec-manager.document-upload-success',
        });
        this.documentsStore.refresh();
      });
  }

  protected onOpen(document: AttachmentDto): void {
    this.documentsStore.selectEntity(document);
  }

  protected onPreview(document: AttachmentDto): void {
    // this.documentsStore.previewDocument(document);
    this.documentsStore.loadDocument(document).subscribe(image => {
      const url = window.URL.createObjectURL(image);
      this.image.set(this.sanitizer.bypassSecurityTrustUrl(url));
    });
  }

  onPage($event: PageEvent) {
    this.documentsStore.setPage($event);
  }

  deselectEntity() {
    this.documentsStore.deselectEntity();
  }
}
