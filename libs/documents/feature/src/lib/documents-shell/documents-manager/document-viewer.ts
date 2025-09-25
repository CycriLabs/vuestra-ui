import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
} from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { DomSanitizer } from '@angular/platform-browser';
import { AttachmentDto } from '@eam-js/attachments/api';
import { DocumentsApiService } from '@eam-js/documents/data-access';
import { map } from 'rxjs';

@Component({
  selector: 'document-viewer',
  template: `
    @if (image.hasValue()) {
      <div class="d-flex justify-content-center">
        <img
          class="w-100"
          [src]="image.value()"
          [alt]="document().displayName"
        />
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DocumentViewer {
  private readonly sanitizer = inject(DomSanitizer);
  private readonly service = inject(DocumentsApiService);

  readonly document = input.required<AttachmentDto>();

  protected readonly image = rxResource({
    params: () => this.document(),
    stream: loaderParams =>
      this.service.download(loaderParams.params.id).pipe(
        map(image => {
          const url = URL.createObjectURL(image);
          return this.sanitizer.bypassSecurityTrustUrl(url);
        })
      ),
  });
}
