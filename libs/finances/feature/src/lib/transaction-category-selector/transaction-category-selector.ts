import {
  ChangeDetectionStrategy,
  Component,
  inject,
  output,
} from '@angular/core';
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
import { CategoryComponent } from '@eam-js/finances/ui';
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
  imports: [
    CollectionSelectComponent,
    NgOptionTemplateDirective,
    NgLabelTemplateDirective,
    CategoryComponent,
  ],
  selector: 'transaction-category-selector',
  template: `<eamx-collection-select
    placeholder="Category"
    bindLabel="name"
    filterProperty="name"
    orderByProperty="name"
    multiple="true"
    [dataLoader]="categoryLoader"
    (selectedItems)="onSelectedItems($event)"
  >
    <ng-template ng-label-tmp let-item="item">
      <transaction-category [category]="item" />
    </ng-template>
    <ng-template ng-option-tmp let-item="item">
      <transaction-category [category]="item" />
    </ng-template>
  </eamx-collection-select>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TransactionCategorySelector {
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
    this.selectionChanged.emit(items);
  }
}
