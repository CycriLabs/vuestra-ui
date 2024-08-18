import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { SelectComponent } from '../select/select.component';
import { CollectionSelectComponent } from './collection-select.component';

@NgModule({
  imports: [CommonModule, ReactiveFormsModule, SelectComponent],
  declarations: [CollectionSelectComponent],
  exports: [CollectionSelectComponent],
})
export class CollectionSelectModule {}
