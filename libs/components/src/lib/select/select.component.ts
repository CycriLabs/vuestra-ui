import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  inject,
  Injector,
  input,
  model,
  output,
  signal,
  TemplateRef,
  ViewEncapsulation,
} from '@angular/core';
import { outputFromObservable, toObservable } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { FormValueControl } from '@angular/forms/signals';
import { NgSelectModule } from '@ng-select/ng-select';
import { debounceTime, defer } from 'rxjs';

export interface ScrollToEndEvent {
  itemSize: number;
  searchValue: string;
}

@Component({
  selector: 'eamx-select',
  imports: [FormsModule, NgTemplateOutlet, NgSelectModule],
  template: `
    <ng-select
      appendTo="body"
      dropdownPosition="auto"
      [bindLabel]="bindLabel()"
      [bindValue]="bindValue()"
      [disabled]="disabled()"
      [fixedPlaceholder]="fixedPlaceholder()"
      [items]="items()"
      [multiple]="multiple()"
      [placeholder]="placeholder()"
      [virtualScroll]="virtualScroll()"
      [(ngModel)]="value"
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
  host: { class: 'block' },
})
export class SelectComponent<T> implements FormValueControl<T | null> {
  private readonly injector = inject(Injector);
  private readonly searchTerm = signal<string>('');

  readonly labelTemplate = input<TemplateRef<unknown>>();
  readonly optionsTemplate = input<TemplateRef<unknown>>();
  readonly bindLabel = input('');
  readonly bindValue = input('');
  readonly disabled = input(false, { transform: booleanAttribute });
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
  readonly selectedItems = output<T>();

  readonly value = model<T | null>(null);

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

  onChange(items: T) {
    this.selectedItems.emit(items);
  }
}
