import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  contentChild,
  input,
  model,
  output,
  signal,
  TemplateRef,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FormValueControl } from '@angular/forms/signals';
import type { CollectionDto, CollectionRequestDto } from '@eam-js/core/http';
import { indicate } from '@eam-js/utilities/rxjs';
import { map, Observable, of, Subscription } from 'rxjs';
import {
  NgLabelTemplateDirective,
  NgOptionTemplateDirective,
  ScrollToEndEvent,
  SelectComponent,
} from '../select/public_api';

const EMPTY_COLLECTION$ = of({
  data: [],
  meta: {
    count: 0,
    filterCount: 0,
    totalCount: 0,
  },
});

export type DataLoader<T> = (
  params: CollectionRequestDto
) => Observable<CollectionDto<T>>;

@Component({
  selector: 'eamx-collection-select',
  imports: [FormsModule, SelectComponent],
  template: `
    <eamx-select
      class="w-full"
      [bindLabel]="bindLabel()"
      [fixedPlaceholder]="fixedPlaceholder()"
      [items]="items()"
      [labelTemplate]="labelTemplate()"
      [multiple]="multiple()"
      [optionsTemplate]="optionsTemplate()"
      [placeholder]="placeholder()"
      [(value)]="value"
      (scrollToEnd)="onScrollToEnd($event)"
      (search)="onSearch($event)"
      (selectedItems)="onSelectedItems($event)"
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CollectionSelectComponent<T> implements FormValueControl<
  T | T[] | null
> {
  readonly dataLoader = input<DataLoader<T>>(() => EMPTY_COLLECTION$);
  readonly placeholder = input('');
  readonly fixedPlaceholder = input(true, { transform: booleanAttribute });
  readonly bindLabel = input('name');
  readonly filterProperty = input('name');
  readonly orderByProperty = input('name');
  readonly showClear = input(true, { transform: booleanAttribute });
  readonly loadingText = '';
  readonly noResultText = '';
  readonly multiple = input(false, { transform: booleanAttribute });
  readonly focus = input(false, { transform: booleanAttribute });

  readonly selectedItems = output<T | T[]>();

  protected readonly labelTemplate = contentChild(NgLabelTemplateDirective, {
    read: TemplateRef,
  });
  protected readonly optionsTemplate = contentChild(NgOptionTemplateDirective, {
    read: TemplateRef,
  });

  readonly items = signal<T[]>([]);
  readonly loading = signal<boolean>(false);
  readonly error = signal<string>('');
  readonly value = model<T | T[] | null>(null);

  private loaderSubscription = Subscription.EMPTY;

  onSearch(searchValue: string) {
    this.items.set([]);
    this.fetchMore({ searchValue, $skip: 0 });
  }

  onScrollToEnd({ itemSize, searchValue }: ScrollToEndEvent) {
    this.fetchMore({ $skip: itemSize, searchValue });
  }

  private fetchMore({
    $skip,
    searchValue,
  }: {
    $skip: number;
    searchValue?: string;
  }) {
    this.loaderSubscription.unsubscribe();
    this.loaderSubscription = this.dataLoader()({
      $skip,
      $top: 10,
      ...(searchValue
        ? {
            filter: [
              {
                field: 'name',
                operator: '$cont',
                value: searchValue,
              },
            ],
          }
        : {}),
      sort: { field: this.orderByProperty(), order: 'ASC' },
    })
      .pipe(
        indicate(loading => this.loading.set(loading)),
        map(collection => collection.data)
      )
      .subscribe({
        next: data => {
          this.items.update(value => [...value, ...data]);
          this.error.set('');
        },
        error: err => this.error.set(err.message),
      });
  }

  onSelectedItems(items: T | T[]) {
    this.value.set(items);
    this.selectedItems.emit(items);
  }
}
