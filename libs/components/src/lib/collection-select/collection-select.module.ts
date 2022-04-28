import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { SelectModule } from '../select/select.module';
import { CollectionSelectComponent } from './collection-select.component';

@NgModule({
  imports: [CommonModule, ReactiveFormsModule, SelectModule],
  declarations: [CollectionSelectComponent],
  exports: [CollectionSelectComponent],
})
export class CollectionSelectModule {}
