import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { AttachmentDto } from '@eam-js/attachments/api';
import { Button } from '@eam-js/components/button';
import { CardImports } from '@eam-js/components/card';
import { Dialog } from '@eam-js/components/dialog';
import { HeadingActionsPortalComponent } from '@eam-js/components/heading';
import { Icon } from '@eam-js/components/icon';
import { ApiErrorBox } from '@eam-js/components/notification';
import { PageEvent, Paginator } from '@eam-js/components/paginator';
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
      <vx-heading-actions-portal id="documents-shell-actions__portal">
        <button vx-button (click)="uploadDocument()">
          <vx-icon>add</vx-icon> {{ t('upload-document') }}
        </button>
      </vx-heading-actions-portal>

      @if (documentsError()) {
        <vx-api-error-box [query]="documentsQuery" />
      } @else {
        <vx-paginator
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
            <vx-card [style.width.px]="'200'">
              <vx-card-content>
                <div>{{ document.displayName }}</div>
              </vx-card-content>

              <vx-card-footer>
                <button vxButton (click)="onOpen(document)">
                  {{ t('open-document') }}
                </button>
                <button
                  vxButton
                  [vxPopoverTriggerData]="{ document }"
                  [vxPopoverTriggerFor]="documentPopover"
                  (vxPopoverClosed)="image.set(null)"
                  (vxPopoverOpened)="onPreview(document)"
                >
                  {{ t('preview-document') }}
                </button>
              </vx-card-footer>
            </vx-card>
          }
        </div>
      }

      <vx-side-panel
        position="right"
        [opened]="selectedDocument()"
        [width]="1024"
      >
        <ng-template vxHeadless>
          <document-details
            [document]="selectedDocument()!"
            (closePanel)="deselectEntity()"
          />
        </ng-template>
      </vx-side-panel>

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
  private readonly dialogService = inject(Dialog);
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
      .open<boolean>(UploadDocumentDialog)
      .closed.pipe(truthy())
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
