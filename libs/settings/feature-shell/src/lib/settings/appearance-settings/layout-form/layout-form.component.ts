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

@Component({
  selector: 'layout-form',
  imports: [FormsModule, MatDivider, MatIcon, MatSlideToggleModule],
  template: `
    <h2 class="mat-h2 mb-0">Layout</h2>

    <mat-divider class="mb-3" />

    <div class="d-flex align-items-center p-3 gap-3">
      <mat-icon>format_textdirection_r_to_l</mat-icon>
      <mat-slide-toggle [checked]="rtl()" (change)="onRtlToggle($event)">
        RTL
      </mat-slide-toggle>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LayoutFormComponent {
  readonly rtl = input.required<boolean>();

  readonly toggleRtl = output<boolean>();

  onRtlToggle($event: MatSlideToggleChange) {
    this.toggleRtl.emit($event.checked);
  }
}
