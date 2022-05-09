import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { SkeletonModule } from '@eam-js/components/skeleton';
import { ProjectDescriptionComponent } from './project-description.component';

@NgModule({
  imports: [CommonModule, SkeletonModule],
  declarations: [ProjectDescriptionComponent],
  exports: [ProjectDescriptionComponent],
})
export class ProjectDescriptionModule {}
