import { ChangeDetectionStrategy, Component, output } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { DebounceClickDirective } from '@eam-js/components/debounce-click';

@Component({
  selector: 'project-search',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    DebounceClickDirective,
  ],
  template: `
    <form class="mb-3 d-flex align-items-center">
      <button
        eamxDebounceClick
        mat-icon-button
        type="button"
        (debounceClick)="onRefresh()"
      >
        <mat-icon>refresh</mat-icon>
      </button>
      <mat-form-field class="w-100 mx-3">
        <input
          matInput
          placeholder="Search for projects..."
          [formControl]="searchValue"
        />
      </mat-form-field>
      <button
        class="flex-shrink-0"
        eamxDebounceClick
        mat-stroked-button
        type="submit"
        (debounceClick)="onSearch()"
      >
        <mat-icon>search</mat-icon> Search
      </button>
    </form>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectSearchComponent {
  readonly searchProjects = output<string>();
  readonly refresh = output<void>();

  protected readonly searchValue = new FormControl<string>('', {
    nonNullable: true,
  });

  onSearch() {
    this.searchProjects.emit(this.searchValue.value);
  }

  onRefresh() {
    this.refresh.emit();
  }
}
