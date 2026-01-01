import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  contentChild,
  forwardRef,
  input,
  model,
  OnDestroy,
  output,
  signal,
  TemplateRef,
  viewChild,
} from '@angular/core';
import {
  ControlValueAccessor,
  FormsModule,
  NG_VALUE_ACCESSOR,
  ReactiveFormsModule,
} from '@angular/forms';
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

const DEFAULT_VALUE_ACCESSOR = {
  provide: NG_VALUE_ACCESSOR,
  useExisting: forwardRef(() => CollectionSelectComponent),
  multi: true,
};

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
  imports: [FormsModule, ReactiveFormsModule, SelectComponent],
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
      [(ngModel)]="selected"
      (scrollToEnd)="onScrollToEnd($event)"
      (search)="onSearch($event)"
      (selectedItems)="onSelectedItems($event)"
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [DEFAULT_VALUE_ACCESSOR],
})
export class CollectionSelectComponent<T>
  implements OnDestroy, ControlValueAccessor, FormValueControl<T[] | null>
{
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
  readonly selected = model<T>();

  readonly selectedItems = output<T[]>();

  private readonly selectComponent = viewChild.required(SelectComponent);
  protected readonly labelTemplate = contentChild(NgLabelTemplateDirective, {
    read: TemplateRef,
  });
  protected readonly optionsTemplate = contentChild(NgOptionTemplateDirective, {
    read: TemplateRef,
  });

  readonly items = signal<T[]>([]);
  readonly loading = signal<boolean>(false);
  readonly error = signal<string>('');
  readonly value = model<T[] | null>([]);

  private formSubscription = Subscription.EMPTY;
  private loaderSubscription = Subscription.EMPTY;

  ngOnDestroy(): void {
    this.formSubscription.unsubscribe();
  }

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

  onSelectedItems(items: T[]) {
    const result = Array.isArray(items) ? items : [items];
    this.value.set(result);
    this.selectedItems.emit(result);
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

  writeValue(value: T): void {
    // workaround, see https://github.com/angular/angular/issues/29218 for details
    setTimeout(() => this.selectComponent().writeValue(value));
  }
}
