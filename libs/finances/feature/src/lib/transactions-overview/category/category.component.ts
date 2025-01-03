import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { LabelComponent } from '@eam-js/components/label';
import { CategoryDto } from '@eam-js/finances/api';

@Component({
  imports: [LabelComponent],
  selector: 'transaction-category',
  template: ` <eamx-label [label]="label()" [color]="color()" /> `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CategoryComponent {
  category = input<CategoryDto | null>();

  label = computed(() => this.category()?.name || 'Uncategorized');
  color = computed(() => this.category()?.color || '#737373');
}
