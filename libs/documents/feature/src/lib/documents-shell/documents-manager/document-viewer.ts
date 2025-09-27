import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  input,
  inputBinding,
  TemplateRef,
  untracked,
  viewChild,
  ViewContainerRef,
} from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { SafeUrl } from '@angular/platform-browser';
import { AttachmentDto } from '@eam-js/attachments/api';
import { PDFEditor } from '@eam-js/components/pdf-editor';
import { DocumentsApiService } from '@eam-js/documents/data-access';
import { map } from 'rxjs';

@Component({
  selector: 'image-viewer',
  template: `
    <div class="d-flex justify-content-center">
      <img class="w-100" [src]="image()" [alt]="alt()" />
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ImageViewer {
  readonly image = input.required<SafeUrl>();
  readonly alt = input<string>('Document Image');
}

@Component({
  imports: [PDFEditor],
  selector: 'pdf-viewer',
  template: ` <pdf-editor [src]="pdf()" class="d-block text-center" /> `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PdfViewer {
  readonly pdf = input.required<SafeUrl>();
}

@Component({
  selector: 'document-viewer',
  template: `
    <ng-template #viewer />

    <ng-template #noViewer>
      <div class="d-flex justify-content-center p-4">
        <p>No viewer available for document type {{ document().fileType }}.</p>
      </div>
    </ng-template>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DocumentViewer {
  private readonly service = inject(DocumentsApiService);

  readonly document = input.required<AttachmentDto>();

  private readonly viewer = viewChild.required('viewer', {
    read: ViewContainerRef,
  });
  private readonly noViewer =
    viewChild.required<TemplateRef<HTMLElement>>('noViewer');

  protected readonly blob = rxResource({
    params: () => this.document(),
    stream: loaderParams =>
      this.service
        .download(loaderParams.params.id)
        .pipe(map(blob => URL.createObjectURL(blob))),
  });

  constructor() {
    effect(() => {
      if (this.blob.hasValue() && this.viewer()) {
        untracked(() => this.renderViewer());
      }
    });
  }

  private renderViewer() {
    this.viewer().clear();
    if (this.document().fileType === 'application/pdf') {
      this.viewer().createComponent(PdfViewer, {
        bindings: [inputBinding('pdf', this.blob.value)],
      });
    } else if (this.document().fileType.startsWith('image/')) {
      this.viewer().createComponent(ImageViewer, {
        bindings: [
          inputBinding('image', this.blob.value),
          inputBinding('alt', () => this.document().displayName),
        ],
      });
    } else {
      this.viewer().createEmbeddedView(this.noViewer());
    }
  }
}
