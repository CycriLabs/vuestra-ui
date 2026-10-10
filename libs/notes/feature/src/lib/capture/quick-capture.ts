import { afterNextRender, Component, inject, viewChild } from '@angular/core';
import { DialogImports, DialogRef } from '@eam-js/components/dialog';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { CaptureBox } from './capture-box';

/** Capture from anywhere in the notes app (C / Alt+C). */
@Component({
  selector: 'quick-capture',
  imports: [TranslocoDirective, DialogImports, CaptureBox],
  template: `
    <ng-container *transloco="let t; prefix: 'notesApp.capture'">
      <h2 eamx-dialog-title icon="bolt">{{ t('title') }}</h2>
      <div eamx-dialog-content>
        <capture-box
          (cancelled)="dialogRef.close()"
          (captured)="dialogRef.close()"
        />
        <p class="eamx-text-muted-xs pt-2">{{ t('dialog-hint') }}</p>
      </div>
    </ng-container>
  `,
})
export class QuickCapture {
  protected readonly dialogRef = inject(DialogRef);
  private readonly box = viewChild.required(CaptureBox);

  constructor() {
    afterNextRender(() => this.box().focus());
  }
}
