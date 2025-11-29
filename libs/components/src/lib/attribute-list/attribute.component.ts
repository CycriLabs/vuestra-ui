import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'eamx-attribute',
  template: `
    <div class="w-1/4 p-1 text-end">
      <strong>{{ key() }}</strong>
    </div>
    <div class="w-3/4 p-1">
      <ng-content />
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex' },
})
export class AttributeComponent {
  readonly key = input.required<string>();
}
