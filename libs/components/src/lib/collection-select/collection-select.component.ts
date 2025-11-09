import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  contentChild,
  forwardRef,
  input,
  OnDestroy,
  output,
  signal,
  TemplateRef,
  viewChild,
} from '@angular/core';
import {
  ControlValueAccessor,
  NG_VALUE_ACCESSOR,
  ReactiveFormsModule,
  UntypedFormControl,
} from '@angular/forms';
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
  imports: [ReactiveFormsModule, SelectComponent],
  template: `
    <eamx-select
      class="w-100"
      [bindLabel]="bindLabel()"
      [fixedPlaceholder]="fixedPlaceholder()"
      [items]="items()"
      [labelTemplate]="labelTemplate()"
      [multiple]="multiple()"
      [optionsTemplate]="optionsTemplate()"
      [placeholder]="placeholder()"
      (scrollToEnd)="onScrollToEnd($event)"
      (search)="onSearch($event)"
      (selectedItems)="onSelectedItems($event)"
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [DEFAULT_VALUE_ACCESSOR],
})
export class CollectionSelectComponent<T>
  implements OnDestroy, ControlValueAccessor
{
  private readonly selectComponent = viewChild.required(SelectComponent);
  protected readonly labelTemplate = contentChild(NgLabelTemplateDirective, {
    read: TemplateRef,
  });
  protected readonly optionsTemplate = contentChild(NgOptionTemplateDirective, {
    read: TemplateRef,
  });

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
  readonly selected = input<T>();

  // selectOption: Observable<T[] | null> = output<T[] | null>();
  readonly selectedItems = output<T[]>();

  readonly items = signal<T[]>([]);
  readonly loading = signal<boolean>(false);
  readonly error = signal<string>('');
  optionControl = new UntypedFormControl();

  private onChange: (value: unknown) => void = () => {
    // TODO: implement
  };
  private formSubscription = Subscription.EMPTY;
  private loaderSubscription = Subscription.EMPTY;

  constructor() {
    /* this.selectOption = this.optionControl.valueChanges.pipe(
      filter(value => !!value),
      map(value => (this.multiSelect ? value : [value]))
    );
    this.formSubscription = this.selectOption.subscribe(value =>
      this.onChange(value)
    );*/
  }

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
    this.selectedItems.emit(Array.isArray(items) ? items : [items]);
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
