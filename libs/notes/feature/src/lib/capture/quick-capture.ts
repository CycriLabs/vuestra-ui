import { afterNextRender, Component, inject, viewChild } from '@angular/core';
import { DialogImports, DialogRef } from '@vuestra/components/dialog';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { CaptureBox } from './capture-box';

/** Capture from anywhere in the notes app (C / Alt+C). */
@Component({
  selector: 'quick-capture',
  imports: [TranslocoDirective, DialogImports, CaptureBox],
  template: `
    <ng-container *transloco="let t; prefix: 'notesApp.capture'">
      <h2 icon="bolt" vx-dialog-title>{{ t('title') }}</h2>
      <div vx-dialog-content>
        <capture-box
          (cancelled)="dialogRef.close()"
          (captured)="dialogRef.close()"
        />
        <p class="text-muted-foreground pt-2 text-xs">{{ t('dialog-hint') }}</p>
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
