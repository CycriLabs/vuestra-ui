import {
  booleanAttribute,
  Component,
  inject,
  input,
  model,
  output,
} from '@angular/core';
import { FormValueControl } from '@angular/forms/signals';
import {
  CollectionSelectComponent,
  DataLoader,
} from '@vuestra/components/collection-select';
import { SelectLabelDef, SelectOptionDef } from '@vuestra/components/select';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { CategoryDto } from '@vuestra/finances/api';
import { CategoriesApiService } from '@vuestra/finances/data-access';
import { TransactionCategory } from '@vuestra/finances/ui';
import { map } from 'rxjs';

const UNCATEGORIZED_CATEGORY: CategoryDto = {
  id: 'UNCATEGORIZED',
  // translation key of the category names
  name: 'uncategorized',
  color: '#737373',
  icon: 'category',
  classification: 'EXPENSE',
  creator: 'system',
  created: new Date().toISOString(),
  updated: new Date().toISOString(),
};

@Component({
  selector: 'transaction-category-selector',
  imports: [
    CollectionSelectComponent,
    SelectOptionDef,
    SelectLabelDef,
    TransactionCategory,
    TranslocoDirective,
  ],
  template: `
    <vx-collection-select
      *transloco="let t; prefix: 'finances'"
      bindLabel="name"
      filterProperty="name"
      orderByProperty="name"
      [dataLoader]="categoryLoader"
      [multiple]="multiple()"
      [placeholder]="t('sec-transaction-dialog.category')"
      (selectedItems)="onSelectedItems($event)"
    >
      <ng-template let-item vxSelectLabel>
        <transaction-category [category]="item" />
      </ng-template>
      <ng-template let-item vxSelectOption>
        <transaction-category [category]="item" />
      </ng-template>
    </vx-collection-select>
  `,
})
export class TransactionCategorySelector implements FormValueControl<
  CategoryDto[]
> {
  readonly multiple = input(true, { transform: booleanAttribute });
  readonly showUncategorized = input(true, { transform: booleanAttribute });
  readonly excludedIds = input<string[]>([]);
  readonly value = model<CategoryDto[]>([]);

  readonly selectionChanged = output<CategoryDto[]>();

  private readonly categoriesService = inject(CategoriesApiService);

  protected readonly categoryLoader: DataLoader<CategoryDto> = params =>
    this.categoriesService.read(params).pipe(
      map(response => ({
        ...response,
        data: response.data.filter(
          category => !this.excludedIds().includes(category.id)
        ),
      })),
      map(response =>
        params.$skip == 0 && this.showUncategorized()
          ? { ...response, data: [UNCATEGORIZED_CATEGORY, ...response.data] }
          : response
      )
    );

  onSelectedItems(selection: CategoryDto[] | CategoryDto | null) {
    // in single mode the select emits the item itself instead of an array
    const items = Array.isArray(selection)
      ? selection
      : selection
        ? [selection]
        : [];
    this.value.set(items);
    this.selectionChanged.emit(items);
  }
}
