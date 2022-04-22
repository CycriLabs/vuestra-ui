import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { DebounceClickModule } from '@eam-js/components/debounce-click';
import { ProjectSearchComponent } from './project-search.component';

@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    DebounceClickModule,
  ],
  exports: [ProjectSearchComponent],
  declarations: [ProjectSearchComponent],
})
export class ProjectSearchModule {}
