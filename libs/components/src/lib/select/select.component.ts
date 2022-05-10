import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  forwardRef,
  Input,
  Output,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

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

  @Output() search = new EventEmitter<string>();
  @Output() scrollToEnd = new EventEmitter<ScrollToEndEvent>();

  disabled = false;
  value?: any;

  private lastSearchTerm = '';
  private onChangeFn: (value: any) => void = () => {};
  private onTouchedFn: (value: any) => void = () => {};

  onOpen() {
    if (this.items?.length === 0) {
      this.search.emit('');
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
    if (term !== this.lastSearchTerm) {
      this.lastSearchTerm = term;
      this.search.emit(term);
    }
  }

  onScrollToEnd() {
    this.scrollToEnd.emit({
      itemSize: this.items?.length || 0,
      searchValue: this.lastSearchTerm,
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
