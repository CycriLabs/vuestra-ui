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
  imports: [FormsModule, MatDivider, MatIcon, MatSlideToggleModule],
  selector: 'layout-form',
  templateUrl: './layout-form.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LayoutFormComponent {
  rtl = input.required<boolean>();

  toggleRtl = output<boolean>();

  onRtlToggle($event: MatSlideToggleChange) {
    this.toggleRtl.emit($event.checked);
  }
}
