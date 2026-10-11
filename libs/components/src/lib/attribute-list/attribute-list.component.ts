import { Component } from '@angular/core';

@Component({
  selector: 'vx-attribute-list',
  template: `<ng-content />`,
  host: { class: 'block' },
})
export class AttributeListComponent {}
