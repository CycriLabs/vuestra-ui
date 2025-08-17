import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  forwardRef,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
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
  imports: [
    CollectionSelectComponent,
    NgOptionTemplateDirective,
    NgLabelTemplateDirective,
    TransactionCategory,
  ],
  selector: 'transaction-category-selector',
  template: `<eamx-collection-select
    placeholder="Category"
    bindLabel="name"
    filterProperty="name"
    orderByProperty="name"
    [multiple]="multiple()"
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
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => TransactionCategorySelector),
      multi: true,
    },
  ],
})
export class TransactionCategorySelector implements ControlValueAccessor {
  private readonly selectComponent = viewChild.required(
    CollectionSelectComponent
  );

  readonly multiple = input(true, { transform: booleanAttribute });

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

  writeValue(obj: unknown): void {
    this.selectComponent().writeValue(obj);
  }

  registerOnChange(fn: (value: unknown) => void): void {
    this.selectComponent().registerOnChange(fn);
  }

  registerOnTouched(fn: () => void): void {
    this.selectComponent().registerOnTouched(fn);
  }

  setDisabledState(isDisabled: boolean): void {
    this.selectComponent().setDisabledState(isDisabled);
  }
}
