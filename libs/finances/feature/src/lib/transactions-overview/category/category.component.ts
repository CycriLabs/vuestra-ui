import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { CategoryDto } from '@eam-js/finances/api';

@Component({
  selector: 'transaction-category',
  template: `
    <div>
      <span
        class="d-inline-block py-1 px-2 border-1 rounded-5 text-small-strong"
        style="
          background-color: color-mix(in srgb, {{ color() }} 5%, white);
          border-color: color-mix(in srgb, {{ color() }} 30%, white);
          color: {{ color() }};"
      >
        {{ label() }}
      </span>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CategoryComponent {
  category = input<CategoryDto | null>();

  label = computed(() => this.category()?.name || 'Uncategorized');
  color = computed(() => this.category()?.color || '#737373');
}
