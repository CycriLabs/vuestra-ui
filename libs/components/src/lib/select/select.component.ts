import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  forwardRef,
  inject,
  Injector,
  input,
  model,
  output,
  signal,
  TemplateRef,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { outputFromObservable, toObservable } from '@angular/core/rxjs-interop';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { FormValueControl } from '@angular/forms/signals';
import { NgSelectComponent, NgSelectModule } from '@ng-select/ng-select';
import { debounceTime, defer } from 'rxjs';

export interface ScrollToEndEvent {
  itemSize: number;
  searchValue: string;
}

@Component({
  selector: 'eamx-select',
  imports: [NgTemplateOutlet, NgSelectModule],
  template: `
    <ng-select
      appendTo="body"
      dropdownPosition="auto"
      [bindLabel]="bindLabel()"
      [bindValue]="bindValue()"
      [fixedPlaceholder]="fixedPlaceholder()"
      [items]="items()"
      [multiple]="multiple()"
      [placeholder]="placeholder()"
      [virtualScroll]="virtualScroll()"
      (change)="onChange($event)"
      (open)="onOpen()"
      (scrollToEnd)="onScrollToEnd()"
      (search)="onSearch($event)"
    >
      @if (labelTemplate()) {
        <ng-template let-item="item" ng-label-tmp>
          <ng-template
            [ngTemplateOutlet]="labelTemplate()"
            [ngTemplateOutletContext]="{ item }"
          />
        </ng-template>
      }
      @if (optionsTemplate()) {
        <ng-template
          let-index="index"
          let-item="item"
          let-search="searchTerm"
          ng-option-tmp
        >
          <ng-template
            [ngTemplateOutlet]="optionsTemplate()"
            [ngTemplateOutletContext]="{ item, index, search }"
          />
        </ng-template>
      }
    </ng-select>
  `,
  styleUrls: ['select.component.scss'],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SelectComponent),
      multi: true,
    },
  ],
  host: { class: 'block' },
})
export class SelectComponent<T>
  implements ControlValueAccessor, FormValueControl<T[] | null>
{
  private readonly injector = inject(Injector);
  private readonly searchTerm = signal<string>('');
  private readonly selectComponent = viewChild.required(NgSelectComponent);

  readonly labelTemplate = input<TemplateRef<unknown>>();
  readonly optionsTemplate = input<TemplateRef<unknown>>();
  readonly bindLabel = input('');
  readonly bindValue = input('');
  readonly items = input<unknown[]>([]);
  readonly placeholder = input('');
  readonly fixedPlaceholder = input(true, { transform: booleanAttribute });
  readonly virtualScroll = input(false, { transform: booleanAttribute });
  readonly multiple = input(false, { transform: booleanAttribute });

  readonly search = outputFromObservable(
    defer(() =>
      toObservable(this.searchTerm, { injector: this.injector })
    ).pipe(debounceTime(200))
  );
  readonly scrollToEnd = output<ScrollToEndEvent>();
  readonly selectedItems = output<T[]>();

  readonly value = model<T[] | null>([]);

  onOpen() {
    if (this.items().length === 0) {
      this.searchTerm.set('');
    }
  }

  onSearch({ term }: { term: string }) {
    if (term !== this.searchTerm()) {
      this.searchTerm.set(term);
    }
  }

  onScrollToEnd() {
    this.scrollToEnd.emit({
      itemSize: this.items().length,
      searchValue: this.searchTerm(),
    });
  }

  onChange(items: T[]) {
    const result = (Array.isArray(items) ? items : [items]).filter(Boolean);
    this.value.set(
      this.bindValue() && result
        ? result.map(i => (i as any)[this.bindValue()])
        : result
    );
    this.selectedItems.emit(result);
  }

  writeValue(obj: T): void {
    // workaround, see https://github.com/angular/angular/issues/29218 for details
    setTimeout(() => this.selectComponent().writeValue(obj));
  }

  setDisabledState(isDisabled: boolean): void {
    this.selectComponent().setDisabledState(isDisabled);
  }

  registerOnChange(fn: (modelValue: T) => void): void {
    this.selectComponent().registerOnChange(fn);
  }

  registerOnTouched(fn: () => void): void {
    this.selectComponent().registerOnTouched(fn);
  }
}
