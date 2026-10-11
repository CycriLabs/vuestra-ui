import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SkeletonComponent } from '@eam-js/components/skeleton';

@Component({
  selector: 'view-issue-skeleton',
  imports: [SkeletonComponent],
  template: `
    <div class="grid grid-cols-12 gap-4">
      <div class="col-span-9 flex flex-col gap-4">
        <vx-skeleton height="250px" />
        <vx-skeleton height="150px" />
        <vx-skeleton height="200px" />
      </div>
      <div class="col-span-3 flex flex-col gap-4">
        <vx-skeleton height="150px" />
        <vx-skeleton height="250px" />
      </div>
    </div>
  `,

  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ViewIssueSkeleton {}
