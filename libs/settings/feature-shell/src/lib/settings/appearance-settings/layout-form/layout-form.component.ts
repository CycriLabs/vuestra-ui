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
  templateUrl: './layout-form.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LayoutFormComponent {
  readonly rtl = input.required<boolean>();

  readonly toggleRtl = output<boolean>();

  onRtlToggle($event: MatSlideToggleChange) {
    this.toggleRtl.emit($event.checked);
  }
}
