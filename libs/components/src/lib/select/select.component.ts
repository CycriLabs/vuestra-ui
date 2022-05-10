import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  forwardRef,
  Input,
  Output,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { BehaviorSubject, debounceTime, defer } from 'rxjs';

export interface ScrollToEndEvent {
  itemSize: number;
  searchValue: string;
}

@Component({
  selector: 'eamx-select',
  templateUrl: 'select.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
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
  @Input() bindLabel = '';
  @Input() bindValue = '';
  @Input() items: any[] | null = [];
  @Input() placeholder = '';
  @Input() virtualScroll = false;

  @Output() search = defer(() => this.searchTerm$).pipe(debounceTime(200));
  @Output() scrollToEnd = new EventEmitter<ScrollToEndEvent>();

  disabled = false;
  value?: any;

  private searchTerm$ = new BehaviorSubject<string>('');
  private onChangeFn: (value: any) => void = () => {};
  private onTouchedFn: (value: any) => void = () => {};

  onOpen() {
    if (this.items?.length === 0) {
      this.searchTerm$.next('');
    }
  }

  onChange($event: any) {
    const value = this.bindValue && $event ? $event[this.bindValue] : $event;
    this.onChangeFn(value);
  }

  onBlur($event: any) {
    this.onTouchedFn($event);
  }

  onSearch({ term }: { term: string; items: any[] }) {
    if (term !== this.searchTerm$.value) {
      this.searchTerm$.next(term);
    }
  }

  onScrollToEnd() {
    this.scrollToEnd.emit({
      itemSize: this.items?.length || 0,
      searchValue: this.searchTerm$.value,
    });
  }

  writeValue(obj: any): void {
    this.value = obj;
  }

  registerOnChange(fn: any): void {
    this.onChangeFn = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouchedFn = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }
}
