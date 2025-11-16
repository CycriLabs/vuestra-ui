import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatDivider } from '@angular/material/divider';
import { MatIcon } from '@angular/material/icon';
import {
  MatSlideToggleChange,
  MatSlideToggleModule,
} from '@angular/material/slide-toggle';
import { TranslocoDirective } from '@eam-js/core/i18n';

@Component({
  selector: 'layout-form',
  imports: [
    FormsModule,
    MatDivider,
    MatIcon,
    MatSlideToggleModule,
    TranslocoDirective,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'settings.secAppearance'">
      <h2 class="mat-h2 m-0">
        {{ t('layout') }}
      </h2>

      <mat-divider />

      <div class="d-flex align-items-center p-3 gap-3">
        <mat-icon>format_textdirection_r_to_l</mat-icon>
        <mat-slide-toggle [checked]="rtl()" (change)="onRtlToggle($event)">
          {{ t('rightToLeft') }}
        </mat-slide-toggle>
      </div>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LayoutForm {
  readonly rtl = input.required<boolean>();

  readonly toggleRtl = output<boolean>();

  onRtlToggle($event: MatSlideToggleChange) {
    this.toggleRtl.emit($event.checked);
  }
}
