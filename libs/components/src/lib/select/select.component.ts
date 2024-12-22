import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  forwardRef,
  inject,
  Injector,
  input,
  output,
  signal,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { outputFromObservable, toObservable } from '@angular/core/rxjs-interop';
import {
  ControlValueAccessor,
  FormsModule,
  NG_VALUE_ACCESSOR,
} from '@angular/forms';
import { NgSelectComponent } from '@ng-select/ng-select';
import { debounceTime, defer } from 'rxjs';

export interface ScrollToEndEvent {
  itemSize: number;
  searchValue: string;
}

@Component({
  imports: [FormsModule, NgSelectComponent],
  selector: 'eamx-select',
  templateUrl: 'select.component.html',
  styleUrls: ['select.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SelectComponent),
      multi: true,
    },
  ],
  host: { class: 'd-block' },
})
export class SelectComponent implements ControlValueAccessor {
  #injector = inject(Injector);
  #searchTerm = signal<string>('');
  selectComponent = viewChild.required(NgSelectComponent);

  selectedItem = input<unknown | null>(null);
  bindLabel = input('');
  bindValue = input('');
  items = input<unknown[]>([]);
  placeholder = input('');
  virtualScroll = input(false, { transform: booleanAttribute });

  search = outputFromObservable(
    defer(() =>
      toObservable(this.#searchTerm, { injector: this.#injector })
    ).pipe(debounceTime(200))
  );
  scrollToEnd = output<ScrollToEndEvent>();

  onOpen() {
    if (this.items().length === 0) {
      this.#searchTerm.set('');
    }
  }

  onSearch({ term }: { term: string }) {
    if (term !== this.#searchTerm()) {
      this.#searchTerm.set(term);
    }
  }

  onScrollToEnd() {
    this.scrollToEnd.emit({
      itemSize: this.items().length,
      searchValue: this.#searchTerm(),
    });
  }

  writeValue(obj: any): void {
    this.selectComponent().writeValue(obj);
  }

  setDisabledState(isDisabled: boolean): void {
    this.selectComponent().setDisabledState(isDisabled);
  }

  registerOnChange(fn: (modelValue: any) => void): void {
    this.selectComponent().registerOnChange(fn);
  }

  registerOnTouched(fn: () => void): void {
    this.selectComponent().registerOnTouched(fn);
  }
}
