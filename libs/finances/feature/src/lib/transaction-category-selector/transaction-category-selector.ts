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
} from '@eam-js/components/collection-select';
import { SelectLabelDef, SelectOptionDef } from '@eam-js/components/select';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { CategoryDto } from '@eam-js/finances/api';
import { CategoriesApiService } from '@eam-js/finances/data-access';
import { TransactionCategory } from '@eam-js/finances/ui';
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
    <eamx-collection-select
      *transloco="let t; prefix: 'finances'"
      bindLabel="name"
      filterProperty="name"
      orderByProperty="name"
      [dataLoader]="categoryLoader"
      [multiple]="multiple()"
      [placeholder]="t('sec-transaction-dialog.category')"
      (selectedItems)="onSelectedItems($event)"
    >
      <ng-template eamxSelectLabel let-item>
        <transaction-category [category]="item" />
      </ng-template>
      <ng-template eamxSelectOption let-item>
        <transaction-category [category]="item" />
      </ng-template>
    </eamx-collection-select>
  `,
})
export class TransactionCategorySelector implements FormValueControl<
  CategoryDto[]
> {
  readonly multiple = input(true, { transform: booleanAttribute });
  readonly value = model<CategoryDto[]>([]);

  readonly selectionChanged = output<CategoryDto[]>();

  private readonly categoriesService = inject(CategoriesApiService);

  protected readonly categoryLoader: DataLoader<CategoryDto> = params =>
    this.categoriesService
      .read(params)
      .pipe(
        map(response =>
          params.$skip == 0
            ? { ...response, data: [UNCATEGORIZED_CATEGORY, ...response.data] }
            : response
        )
      );

  onSelectedItems(items: CategoryDto[]) {
    this.value.set(items);
    this.selectionChanged.emit(items);
  }
}
