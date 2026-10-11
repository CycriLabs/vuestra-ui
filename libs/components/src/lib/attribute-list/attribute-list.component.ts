import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'vx-attribute-list',
  template: `<ng-content />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class AttributeListComponent {}
