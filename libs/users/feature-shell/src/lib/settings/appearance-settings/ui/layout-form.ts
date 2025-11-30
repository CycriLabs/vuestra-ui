import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  MatSlideToggleChange,
  MatSlideToggleModule,
} from '@angular/material/slide-toggle';
import { DividerComponent } from '@eam-js/components/divider';
import { Icon } from '@eam-js/components/icon';
import { TranslocoDirective } from '@eam-js/core/i18n';

@Component({
  selector: 'layout-form',
  imports: [
    FormsModule,
    DividerComponent,
    Icon,
    MatSlideToggleModule,
    TranslocoDirective,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'settings.secAppearance'">
      <h2 class="mat-h2 m-0">
        {{ t('layout') }}
      </h2>

      <eamx-divider />

      <div class="flex items-center gap-3 p-3">
        <eamx-icon>format_textdirection_r_to_l</eamx-icon>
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
