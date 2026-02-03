import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { PageEvent } from '@angular/material/paginator';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { AttachmentDto } from '@eam-js/attachments/api';
import { Button } from '@eam-js/components/button';
import { CardImports } from '@eam-js/components/card';
import { HeadingActionsPortalComponent } from '@eam-js/components/heading';
import { Icon } from '@eam-js/components/icon';
import { ApiErrorBox } from '@eam-js/components/notification';
import { Paginator } from '@eam-js/components/paginator';
import { PopoverModule } from '@eam-js/components/popover';
import { SidePanel, SidePanelHeadless } from '@eam-js/components/side-panel';
import { ToastService } from '@eam-js/components/toast';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { truthy } from '@eam-js/utilities/rxjs';
import { UploadDocumentDialog } from '../../upload-document-dialog';
import { DocumentDetails } from './document-details';
import { DocumentsStore } from './documents.store';

@Component({
  selector: 'documents-manager',
  imports: [
    MatDialogModule,
    ApiErrorBox,
    Button,
    CardImports,
    HeadingActionsPortalComponent,
    Icon,
    Paginator,
    PopoverModule,
    SidePanel,
    SidePanelHeadless,
    TranslocoDirective,
    DocumentDetails,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'documents.sec-manager'">
      <eamx-heading-actions-portal id="documents-shell-actions__portal">
        <button eamx-button (click)="uploadDocument()">
          <eamx-icon>add</eamx-icon> {{ t('upload-document') }}
        </button>
      </eamx-heading-actions-portal>

      @if (documentsError()) {
        <eamx-api-error-box [query]="documentsQuery" />
      } @else {
        <eamx-paginator
          align="end"
          class="mb-2 block"
          [currentPage]="pageIndex()"
          [pageSize]="pageSize()"
          [showFirstLastButtons]="true"
          [showPageInfo]="true"
          [showPageNumbers]="true"
          [showPageSizeSelector]="true"
          [totalItems]="totalCount()"
          (page)="onPage($event)"
        />

        <div class="flex flex-wrap gap-2">
          @for (
            document of documentsQuery.data()?.data || [];
            track document.id
          ) {
            <eamx-card [style.width.px]="'200'">
              <eamx-card-content>
                <div>{{ document.displayName }}</div>
              </eamx-card-content>

              <eamx-card-footer>
                <button eamxButton (click)="onOpen(document)">
                  {{ t('open-document') }}
                </button>
                <button
                  eamxButton
                  [eamxPopoverTriggerData]="{ document }"
                  [eamxPopoverTriggerFor]="documentPopover"
                  (eamxPopoverClosed)="image.set(null)"
                  (eamxPopoverOpened)="onPreview(document)"
                >
                  {{ t('preview-document') }}
                </button>
              </eamx-card-footer>
            </eamx-card>
          }
        </div>
      }

      <eamx-side-panel
        position="right"
        [opened]="selectedDocument()"
        [width]="1024"
      >
        <ng-template headless>
          <document-details
            [document]="selectedDocument()!"
            (closePanel)="deselectEntity()"
          />
        </ng-template>
      </eamx-side-panel>

      <ng-template #documentPopover let-document>
        @if (image()) {
          <div class="flex justify-center">
            <img alt="Attachment" class="w-full" [src]="image()" />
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

  protected readonly documentsQuery = this.documentsStore.documentsQuery;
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
