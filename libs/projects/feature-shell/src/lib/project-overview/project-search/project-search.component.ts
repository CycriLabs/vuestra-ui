import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Output,
} from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { DebounceClickDirective } from '@eam-js/components/debounce-click';

@Component({
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    DebounceClickDirective,
  ],
  selector: 'project-search',
  templateUrl: 'project-search.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectSearchComponent {
  @Output() search = new EventEmitter<string>();
  @Output() refresh = new EventEmitter<string>();

  searchValue = new FormControl<string>('', { nonNullable: true });

  onSearch() {
    this.search.emit(this.searchValue.value);
  }

  onRefresh() {
    this.refresh.emit(this.searchValue.value);
  }
}
