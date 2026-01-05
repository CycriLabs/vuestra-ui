import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
} from '@angular/core';

@Component({
  selector: 'eamx-list-item, a[eamx-list-item], button[eamx-list-item]',
  imports: [],
  template: ` <ng-content /> `,
  styles: [
    `
      @reference "tailwindcss";

      .eamx-list-item .eamx-icon {
        @apply ms-2 me-3;
      }
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'eamx-list-item flex items-center py-3 pe-3',
  },
})
export class ListItem {}
