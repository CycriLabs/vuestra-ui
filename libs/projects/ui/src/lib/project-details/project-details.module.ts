import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { AttributeListModule } from '@eam-js/components/attribute-list';
import { DateTimeDisplayModule } from '@eam-js/components/date-time-display';
import { SkeletonModule } from '@eam-js/components/skeleton';
import { ProjectStatusModule } from '../project-status/project-status.module';
import { ProjectDetailsComponent } from './project-details.component';

@NgModule({
  imports: [
    CommonModule,
    MatCardModule,
    AttributeListModule,
    DateTimeDisplayModule,
    SkeletonModule,
    ProjectStatusModule,
  ],
  declarations: [ProjectDetailsComponent],
  exports: [ProjectDetailsComponent],
})
export class ProjectDetailsModule {}
