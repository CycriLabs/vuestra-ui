import { Component, computed, input } from '@angular/core';
import { Tag } from '@vuestra/components/tag';
import { translateObjectSignal } from '@vuestra/core/i18n';
import { CategoryDto } from '@vuestra/finances/api';

@Component({
  selector: 'transaction-category',
  imports: [Tag],
  template: `
    <vx-tag [color]="color()" [prependIcon]="icon()">{{
      translatedLabel()
    }}</vx-tag>
  `,
})
export class TransactionCategory {
  readonly category = input<CategoryDto | null>();

  readonly label = computed(() => this.category()?.name || 'uncategorized');
  readonly color = computed(() => this.category()?.color || '#737373');
  readonly icon = computed(() => this.category()?.icon || 'category');

  readonly defaultCategoryTranslations = translateObjectSignal('category');
  readonly translatedLabel = computed(
    () => this.defaultCategoryTranslations()[this.label()] || this.label()
  );
}
