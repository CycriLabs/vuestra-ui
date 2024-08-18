import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  forwardRef,
  Input,
  Output,
  ViewChild,
  ViewEncapsulation,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import {
  NgLabelTemplateDirective,
  NgOptionTemplateDirective,
  NgSelectComponent,
} from '@ng-select/ng-select';
import { BehaviorSubject, debounceTime, defer } from 'rxjs';

export interface ScrollToEndEvent {
  itemSize: number;
  searchValue: string;
}

@Component({
  standalone: true,
  selector: 'eamx-select',
  templateUrl: 'select.component.html',
  styleUrls: ['select.component.scss'],
  imports: [
    NgLabelTemplateDirective,
    NgOptionTemplateDirective,
    NgSelectComponent,
  ],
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
  @ViewChild(NgSelectComponent, { static: true })
  selectComponent!: NgSelectComponent;

  @Input() bindLabel = '';
  @Input() bindValue = '';
  @Input() items: any[] | null = [];
  @Input() placeholder = '';
  @Input({ transform: booleanAttribute }) virtualScroll = false;

  @Output() search = defer(() => this.searchTerm$).pipe(debounceTime(200));
  @Output() scrollToEnd = new EventEmitter<ScrollToEndEvent>();

  private searchTerm$ = new BehaviorSubject<string>('');

  onOpen() {
    if (this.items?.length === 0) {
      this.searchTerm$.next('');
    }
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
    this.selectComponent.writeValue(obj);
  }

  setDisabledState(isDisabled: boolean): void {
    this.selectComponent.setDisabledState(isDisabled);
  }

  registerOnChange(fn: (modelValue: any) => void): void {
    this.selectComponent.registerOnChange(fn);
  }

  registerOnTouched(fn: () => void): void {
    this.selectComponent.registerOnTouched(fn);
  }
}
