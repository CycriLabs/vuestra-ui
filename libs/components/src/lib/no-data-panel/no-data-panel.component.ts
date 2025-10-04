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
  template: `
    <div class="flex-grow-1"></div>

    <mat-icon class="no-data-image mat-text-primary">
      {{ icon() }}
    </mat-icon>

    <h1>
      {{ header() }}
    </h1>

    <section class="mb-3 mat-body">
      {{ text() }}
    </section>

    @if (actionLabel()) {
      <button mat-raised-button (click)="onClick()">
        {{ actionLabel() }}
      </button>
    }

    @if (!center()) {
      <div class="flex-grow-1"></div>
    }
    <div class="flex-grow-1"></div>
  `,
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
