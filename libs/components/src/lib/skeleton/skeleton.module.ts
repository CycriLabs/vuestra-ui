import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { SkeletonComponent } from './skeleton.component';
import { SkeletonDirective } from './skeleton.directive';

@NgModule({
  imports: [CommonModule],
  declarations: [SkeletonComponent, SkeletonDirective],
  exports: [SkeletonComponent, SkeletonDirective],
})
export class SkeletonModule {}
