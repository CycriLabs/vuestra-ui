import {
  ChangeDetectionStrategy,
  Component,
  input,
  ViewEncapsulation,
} from '@angular/core';

@Component({
  selector: 'eamx-list-subheader',
  template: `
    <span class="eamx-text-xs eamx-text-semibold uppercase">
      {{ label() }}
    </span>

    <div class="divider h-px w-full"></div>
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'eamx-list-subheader flex items-center gap-2',
  },
})
export class ListSubheader {
  readonly label = input.required<string>();
}
