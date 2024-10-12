import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  standalone: true,
  selector: 'eamx-attribute',
  template: `
    <div class="w-25 p-1 text-end">
      <strong>{{ key() }}</strong>
    </div>
    <div class="w-75 p-1">
      <ng-content></ng-content>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'd-flex' },
})
export class AttributeComponent {
  key = input.required<string>();
}
