import {
  booleanAttribute,
  ChangeDetectionStrategy,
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
import {
  NgLabelTemplateDirective,
  NgOptionTemplateDirective,
} from '@eam-js/components/select';
import { CategoryDto } from '@eam-js/finances/api';
import { CategoriesApiService } from '@eam-js/finances/data-access';
import { TransactionCategory } from '@eam-js/finances/ui';
import { map } from 'rxjs';

const UNCATEGORIZED_CATEGORY: CategoryDto = {
  id: 'UNCATEGORIZED',
  name: 'Uncategorized',
  color: '#737373',
  icon: 'category',
  creator: 'system',
  created: new Date().toISOString(),
  updated: new Date().toISOString(),
};

@Component({
  selector: 'transaction-category-selector',
  imports: [
    CollectionSelectComponent,
    NgOptionTemplateDirective,
    NgLabelTemplateDirective,
    TransactionCategory,
  ],
  template: `<eamx-collection-select
    bindLabel="name"
    filterProperty="name"
    orderByProperty="name"
    placeholder="Category"
    [dataLoader]="categoryLoader"
    [multiple]="multiple()"
    (selectedItems)="onSelectedItems($event)"
  >
    <ng-template let-item="item" ng-label-tmp>
      <transaction-category [category]="item" />
    </ng-template>
    <ng-template let-item="item" ng-option-tmp>
      <transaction-category [category]="item" />
    </ng-template>
  </eamx-collection-select>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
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
