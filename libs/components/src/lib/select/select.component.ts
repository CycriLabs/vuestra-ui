import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
} from '@angular/core';

export interface ScrollToEndEvent {
  itemSize: number;
  searchValue: string;
}

@Component({
  selector: 'eamx-select',
  templateUrl: 'select.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'd-block' },
})
export class SelectComponent {
  @Input() bindLabel = '';
  @Input() items: any[] | null = [];
  @Input() placeholder = '';
  @Input() virtualScroll = false;

  @Output() search = new EventEmitter<string>();
  @Output() scrollToEnd = new EventEmitter<ScrollToEndEvent>();

  private lastSearchTerm = '';

  constructor() {}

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
}
