import { booleanAttribute, Component, input, output } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { Icon } from '@vuestra/components/icon';
import { TranslocoDirective } from '@vuestra/core/i18n';

/**
 * Says why no PDF is shown: it could not be opened, or the browser is too old
 * for pdf.js.
 */
@Component({
  selector: 'vp-pdf-error',
  imports: [TranslocoDirective, Button, Icon],
  template: `
    <ng-container *transloco="let t; prefix: 'pdfAnnotator'">
      <vx-icon class="text-destructive" size="l">error</vx-icon>
      <span class="font-medium">{{
        t(unsupported() ? 'unsupported-title' : 'error-title')
      }}</span>
      <span class="text-muted-foreground max-w-sm text-sm">{{
        t(unsupported() ? 'unsupported-text' : 'error-text')
      }}</span>
      @if (retryable() && !unsupported()) {
        <button
          class="mt-2"
          type="button"
          variant="outline"
          vxButton
          (click)="retry.emit()"
        >
          {{ t('retry') }}
        </button>
      }
    </ng-container>
  `,
  host: {
    class: 'flex flex-col items-center justify-center gap-2 p-6 text-center',
    role: 'alert',
  },
})
export class VpPdfError {
  /** The browser is too old; trying again cannot help then. */
  readonly unsupported = input(false, { transform: booleanAttribute });
  /** Offers a button to try again. */
  readonly retryable = input(false, { transform: booleanAttribute });

  readonly retry = output<void>();
}
