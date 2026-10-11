import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
} from '@angular/core';

@Component({
  selector: 'vx-list-item, a[vx-list-item], button[vx-list-item]',
  imports: [],
  template: ` <ng-content /> `,
  styles: [
    `
      @reference "tailwindcss";

      .vx-list-item .vx-icon {
        @apply ms-2 me-3;
      }
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'vx-list-item flex items-center py-3 pe-3',
  },
})
export class ListItem {}
