import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  input,
  output,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  imports: [MatIconModule, MatButtonModule],
  selector: 'eamx-no-data-panel',
  templateUrl: 'no-data-panel.component.html',
  styleUrls: ['no-data-panel.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'w-100 h-100 d-flex flex-column align-items-center' },
})
export class NoDataPanelComponent {
  icon = input('question_mark');
  header = input('No Data');
  text = input('Currently, no data is available.');
  actionLabel = input('');
  center = input(false, { transform: booleanAttribute });

  action = output<void>();

  onClick() {
    this.action.emit();
  }
}
