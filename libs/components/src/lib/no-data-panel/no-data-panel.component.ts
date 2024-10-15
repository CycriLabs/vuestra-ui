import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
  booleanAttribute,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  standalone: true,
  imports: [MatIconModule, MatButtonModule],
  selector: 'eamx-no-data-panel',
  templateUrl: 'no-data-panel.component.html',
  styleUrls: ['no-data-panel.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'w-100 h-100 d-flex flex-column align-items-center' },
})
export class NoDataPanelComponent {
  @Input() icon = 'question_mark';
  @Input() header = 'No Data';
  @Input() text = 'Currently, no data is available.';
  @Input() actionLabel = '';
  @Input({ transform: booleanAttribute }) center = false;

  @Output() action = new EventEmitter<void>();

  onClick() {
    this.action.emit();
  }
}
