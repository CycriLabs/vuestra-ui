import { Component, computed, input } from '@angular/core';
import { Tag } from '@eam-js/components/tag';
import { translateObjectSignal } from '@eam-js/core/i18n';
import { CategoryDto } from '@eam-js/finances/api';

@Component({
  selector: 'transaction-category',
  imports: [Tag],
  template: `
    <eamx-tag [color]="color()" [prependIcon]="icon()">{{
      translatedLabel()
    }}</eamx-tag>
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
