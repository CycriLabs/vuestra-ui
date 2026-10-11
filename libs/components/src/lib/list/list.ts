import { Component, ViewEncapsulation } from '@angular/core';

@Component({
  selector: 'vx-list',
  template: `<ng-content />`,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'vx-list block',
  },
})
export class List {}
