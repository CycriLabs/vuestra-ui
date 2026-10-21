import { Component, computed, effect, input } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Button } from '@eam-js/components/button';
import { Icon } from '@eam-js/components/icon';
import { ApiErrorBox } from '@eam-js/components/notification';
import { PDFEditor } from '@eam-js/components/pdf-editor';
import { SkeletonDirective } from '@eam-js/components/skeleton';
import { ApiError } from '@eam-js/core/http';
import { provideI18nFeatureScope, TranslocoDirective } from '@eam-js/core/i18n';
import { map, Observable } from 'rxjs';
import { fileIcon } from '../attachment-file';

/** An attachment as shown by {@link AttachmentViewer}. */
export interface ViewableAttachment {
  id: string;
  displayName: string;
  mimeType: string;
  /** Used as file name when downloading, falls back to the display name. */
  originalName?: string;
}

/** Loads the content of an attachment. */
export type AttachmentLoader = (
  attachment: ViewableAttachment
) => Observable<Blob>;

/**
 * Shows the content of an attachment: PDFs and images are previewed, any
 * other file can be downloaded.
 *
 * @example
 * <attachment-viewer
 *   [attachment]="attachment()"
 *   [loader]="loader"
 * />
 */
@Component({
  selector: 'attachment-viewer',
  imports: [
    TranslocoDirective,
    ApiErrorBox,
    Button,
    Icon,
    PDFEditor,
    SkeletonDirective,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'attachments.viewer'">
      @if (error(); as error) {
        <vx-api-error-box [apiError]="error" />
      } @else if (url.isLoading()) {
        <div *vxSkeleton="true; height: '320px'"></div>
      } @else if (url.hasValue()) {
        @let src = url.value();
        @switch (kind()) {
          @case ('pdf') {
            <vx-pdf-editor class="block text-center" [src]="src" />
          }
          @case ('image') {
            <div class="flex justify-center">
              <img
                class="w-full"
                [alt]="attachment().displayName"
                [src]="src"
              />
            </div>
          }
          @default {
            <div class="flex flex-col items-center gap-3 p-4 text-center">
              <vx-icon class="text-on-muted">{{ icon() }}</vx-icon>
              <p>{{ t('no-preview') }}</p>
              <a vx-button [download]="fileName()" [href]="src">
                <vx-icon>download</vx-icon>
                {{ t('download') }}
              </a>
            </div>
          }
        }
      }
    </ng-container>
  `,
  providers: [
    provideI18nFeatureScope(
      'attachments',
      lang => import(`../../i18n/${lang}.json`)
    ),
  ],
})
export class AttachmentViewer {
  readonly attachment = input.required<ViewableAttachment>();
  readonly loader = input.required<AttachmentLoader>();

  protected readonly url = rxResource({
    params: () => ({ attachment: this.attachment(), loader: this.loader() }),
    stream: ({ params }) =>
      params
        .loader(params.attachment)
        .pipe(map(blob => URL.createObjectURL(blob))),
  });

  protected readonly error = computed(() => {
    const error = this.url.error();
    if (!error || error instanceof ApiError) {
      return error ?? null;
    }
    return new ApiError(error.message, 0);
  });

  protected readonly kind = computed(() => {
    const mimeType = this.attachment().mimeType;
    if (mimeType === 'application/pdf') {
      return 'pdf';
    }
    return mimeType.startsWith('image/') ? 'image' : 'other';
  });
  protected readonly icon = computed(() =>
    fileIcon(this.attachment().mimeType)
  );
  protected readonly fileName = computed(
    () => this.attachment().originalName || this.attachment().displayName
  );

  constructor() {
    effect(onCleanup => {
      if (this.url.hasValue()) {
        const url = this.url.value();
        onCleanup(() => URL.revokeObjectURL(url));
      }
    });
  }
}
