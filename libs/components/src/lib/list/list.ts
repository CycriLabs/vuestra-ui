import { Component, ViewEncapsulation } from '@angular/core';

@Component({
  selector: 'eamx-list',
  template: `<ng-content />`,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'eamx-list block',
  },
})
export class List {}
