import { Component, ViewEncapsulation } from '@angular/core';

@Component({
  selector: 'eamx-avatar-group',
  template: ` <ng-content /> `,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'flex -space-x-2',
  },
})
export class AvatarGroup {}
