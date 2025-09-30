import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { LabelComponent } from '@eam-js/components/label';
import { translateObjectSignal } from '@eam-js/core/i18n';
import { CategoryDto } from '@eam-js/finances/api';

@Component({
  selector: 'transaction-category',
  imports: [LabelComponent],
  template: `<eamx-label
    [color]="color()"
    [label]="translatedLabel()"
    [prependIcon]="icon()"
  />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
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
