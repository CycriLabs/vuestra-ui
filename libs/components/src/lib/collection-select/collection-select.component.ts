import { AsyncPipe } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  forwardRef,
  Input,
  OnDestroy,
  ViewChild,
} from '@angular/core';
import {
  ControlValueAccessor,
  NG_VALUE_ACCESSOR,
  ReactiveFormsModule,
  UntypedFormControl,
} from '@angular/forms';
import type { CollectionDto, CollectionRequestDto } from '@eam-js/core/http';
import { indicate } from '@eam-js/utilities/rxjs';
import { BehaviorSubject, map, Observable, of, Subscription } from 'rxjs';
import { ScrollToEndEvent, SelectComponent } from '../select/select.component';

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
  standalone: true,
  imports: [AsyncPipe, ReactiveFormsModule, SelectComponent],
  selector: 'eamx-collection-select',
  templateUrl: './collection-select.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [DEFAULT_VALUE_ACCESSOR],
})
export class CollectionSelectComponent<T>
  implements OnDestroy, ControlValueAccessor
{
  @ViewChild(SelectComponent, { static: true })
  selectComponent!: SelectComponent;

  @Input() dataLoader: DataLoader<T> = () => EMPTY_COLLECTION$;
  @Input() placeholder = '';
  @Input() bindLabel = 'name';
  @Input() filterProperty = 'name';
  @Input() orderByProperty = 'name';
  @Input({ transform: booleanAttribute }) showClear = true;
  @Input() loadingText = '';
  @Input() noResultText = '';
  @Input({ transform: booleanAttribute }) multiSelect = false;
  @Input({ transform: booleanAttribute }) focus = false;

  @Input() set selected(option: T) {
    if (option) {
      // do not emit event when set via the input to avoid duplicate
      // fetch events in the parent component
      //this.optionControl.setValue(option, { emitEvent: false });
    }
  }

  //  @Output() selectOption: Observable<T[] | null>;

  items$ = new BehaviorSubject<T[]>([]);
  loading$ = new BehaviorSubject<boolean>(false);
  error$ = new BehaviorSubject<string>('');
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
    this.items$.next([]);
    this.fetchMore({ searchValue, offset: 0 });
  }

  onScrollToEnd({ itemSize, searchValue }: ScrollToEndEvent) {
    this.fetchMore({ offset: itemSize, searchValue });
  }

  private fetchMore({
    offset,
    searchValue,
  }: {
    offset: number;
    searchValue?: string;
  }) {
    this.loaderSubscription.unsubscribe();
    this.loaderSubscription = this.dataLoader({
      offset,
      limit: 10,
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
      sort: { field: this.orderByProperty, order: 'ASC' },
    })
      .pipe(
        indicate(loading => this.loading$.next(loading)),
        map(collection => collection.data)
      )
      .subscribe({
        next: data => {
          this.items$.next([...this.items$.getValue(), ...data]);
          this.error$.next('');
        },
        error: err => this.error$.next(err.message),
      });
  }

  registerOnChange(fn: (value: unknown) => void): void {
    this.selectComponent.registerOnChange(fn);
  }

  registerOnTouched(fn: () => void): void {
    this.selectComponent.registerOnTouched(fn);
  }

  setDisabledState(isDisabled: boolean): void {
    this.selectComponent.setDisabledState(isDisabled);
  }

  writeValue(value: T): void {
    // workaround, see https://github.com/angular/angular/issues/29218 for details
    setTimeout(() => this.selectComponent.writeValue(value));
  }
}
