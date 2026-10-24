import { Component, input } from '@angular/core';
import {
  DESK_STATE_COLORS,
  DeskState,
  PARTLY_BOOKED_BADGE_COLOR,
} from './desk-booking-model';

/** The ring a desk is drawn with in its state, as in the legend. */
@Component({
  selector: 'desk-state-icon',
  template: `
    <span
      class="relative inline-block size-3 rounded-full border-2"
      [class.border-dashed]="state() === 'inactive'"
      [style.border-color]="colors[state()]"
    >
      @if (state() === 'partly') {
        <span
          class="absolute -top-1.5 -right-1.5 size-2 rounded-full"
          [style.background]="partlyColor"
        ></span>
      }
    </span>
  `,
  host: { 'aria-hidden': 'true', class: 'inline-flex shrink-0' },
})
export class DeskStateIcon {
  readonly state = input.required<DeskState>();

  protected readonly colors = DESK_STATE_COLORS;
  protected readonly partlyColor = PARTLY_BOOKED_BADGE_COLOR;
}
