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
  selector: 'eamx-no-data-panel',
  imports: [MatIconModule, MatButtonModule],
  templateUrl: 'no-data-panel.component.html',
  styleUrls: ['no-data-panel.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'w-100 h-100 d-flex flex-column align-items-center' },
})
export class NoDataPanelComponent {
  readonly icon = input('question_mark');
  readonly header = input('No Data');
  readonly text = input('Currently, no data is available.');
  readonly actionLabel = input('');
  readonly center = input(false, { transform: booleanAttribute });

  readonly action = output<void>();

  onClick() {
    this.action.emit();
  }
}
