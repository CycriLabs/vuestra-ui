import {
  booleanAttribute,
  Component,
  contentChild,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { FormValueControl } from '@angular/forms/signals';
import { indicate } from '@vuestra/utilities/rxjs';
import { map, Observable, of, Subscription } from 'rxjs';
import { FormFieldControl } from '../form-field/form-field-control';
import { Select } from '../select/select';
import { SelectLabelDef, SelectOptionDef } from '../select/select-templates';
import { SelectScrollToEndEvent, SelectVariants } from '../select/select-utils';
import type { CollectionDto, CollectionRequestDto } from './collection-models';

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
  selector: 'vx-collection-select',
  imports: [Select],
  template: `
    <vx-select
      class="w-full"
      [ariaLabelledBy]="labelId()"
      [bindLabel]="bindLabel()"
      [clearable]="showClear()"
      [disabled]="disabled()"
      [filterLocally]="false"
      [forceInvalid]="errorState()"
      [id]="id()"
      [items]="items()"
      [labelTemplate]="labelDef()?.template"
      [loading]="loading()"
      [multiple]="multiple()"
      [optionsTemplate]="optionDef()?.template"
      [placeholder]="placeholder()"
      [readonly]="readonly()"
      [required]="required()"
      [size]="size()"
      [(value)]="value"
      (scrollToEnd)="onScrollToEnd($event)"
      (search)="onSearch($event)"
      (selectedItems)="onSelectedItems($event)"
      (touch)="touch.emit()"
    />
  `,
  providers: [
    { provide: FormFieldControl, useExisting: CollectionSelectComponent },
  ],
  host: { class: 'block', '[attr.id]': 'null' },
})
export class CollectionSelectComponent<T>
  extends FormFieldControl
  implements FormValueControl<T | null>
{
  readonly dataLoader = input<DataLoader<T>>(() => EMPTY_COLLECTION$);
  readonly placeholder = input('');
  readonly bindLabel = input('name');
  readonly filterProperty = input('name');
  readonly orderByProperty = input('name');
  readonly showClear = input(true, { transform: booleanAttribute });
  readonly multiple = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Shows the value, but it can't be changed; set by `[formField]`. */
  readonly readonly = input(false, { transform: booleanAttribute });
  /** Announces the select as required; set by `[formField]`. */
  readonly required = input(false, { transform: booleanAttribute });
  readonly id = input<string>();
  readonly size = input<SelectVariants['size']>('default');

  readonly selectedItems = output<T>();
  readonly touch = output<void>();

  private readonly select = viewChild.required(Select);

  protected readonly labelDef = contentChild(SelectLabelDef);
  protected readonly optionDef = contentChild(SelectOptionDef);

  readonly items = signal<T[]>([]);
  readonly loading = signal<boolean>(false);
  readonly error = signal<string>('');
  readonly value = model<T | null>(null);

  private loaderSubscription = Subscription.EMPTY;

  focus(options?: FocusOptions) {
    this.select().focus(options);
  }

  onSearch(searchValue: string) {
    this.items.set([]);
    this.fetchMore({ searchValue, $skip: 0 });
  }

  onScrollToEnd({ itemSize, searchValue }: SelectScrollToEndEvent) {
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
                field: this.filterProperty(),
                operator: '$cont',
                value: searchValue,
              },
            ],
          }
        : {}),
      $sort: [`${this.orderByProperty()},asc`],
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

  onSelectedItems(items: unknown) {
    this.value.set(items as T);
    this.selectedItems.emit(items as T);
  }
}
