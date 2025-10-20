import { ChangeDetectionStrategy, Component, model } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

@Component({
  selector: 'project-search',
  imports: [FormsModule, MatFormFieldModule, MatInputModule],
  template: `
    <mat-form-field class="w-100">
      <input
        matInput
        placeholder="Search for projects..."
        [(ngModel)]="searchValue"
      />
    </mat-form-field>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectSearch {
  readonly searchValue = model<string>('');
}
