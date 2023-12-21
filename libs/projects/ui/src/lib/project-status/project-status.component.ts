import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  Input,
  booleanAttribute,
} from '@angular/core';
import { LabelModule } from '@eam-js/components/label';

@Component({
  standalone: true,
  imports: [CommonModule, LabelModule],
  selector: 'project-status',
  templateUrl: './project-status.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectStatusComponent {
  @Input({ transform: booleanAttribute }) active = true;

  get label() {
    return this.active ? 'active' : 'inactive';
  }

  get type() {
    return this.active ? 'primary' : 'default';
  }
}
