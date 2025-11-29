import { ChangeDetectionStrategy, Component, model } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatFormField } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { AutofocusDirective } from '@eam-js/components/autofocus';

@Component({
  selector: 'project-search',
  imports: [FormsModule, MatFormField, MatInput, AutofocusDirective],
  template: `
    <mat-form-field class="w-full">
      <input
        eamxAutofocus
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
