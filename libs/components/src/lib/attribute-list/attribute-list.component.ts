import { Component } from '@angular/core';

@Component({
  selector: 'eamx-attribute-list',
  template: `<ng-content />`,
  host: { class: 'block' },
})
export class AttributeListComponent {}
