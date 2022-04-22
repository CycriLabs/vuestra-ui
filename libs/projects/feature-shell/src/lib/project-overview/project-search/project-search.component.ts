import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Output,
} from '@angular/core';
import { FormControl } from '@angular/forms';

@Component({
  selector: 'project-search',
  templateUrl: 'project-search.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectSearchComponent {
  @Output() search = new EventEmitter<string>();
  @Output() refresh = new EventEmitter<string>();

  searchValue = new FormControl('');

  onSearch() {
    this.search.emit(this.searchValue.value);
  }

  onRefresh() {
    this.refresh.emit(this.searchValue.value);
  }
}
