import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Output,
} from '@angular/core';

@Component({
  selector: 'project-search',
  templateUrl: 'project-search.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectSearchComponent {
  @Output() search = new EventEmitter<string>();
  @Output() refresh = new EventEmitter<void>();

  onSearch(value: string) {
    this.search.emit(value);
  }

  onRefresh() {
    this.refresh.emit();
  }
}
