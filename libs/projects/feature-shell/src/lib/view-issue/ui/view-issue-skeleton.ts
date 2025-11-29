import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SkeletonComponent } from '@eam-js/components/skeleton';

@Component({
  selector: 'view-issue-skeleton',
  imports: [SkeletonComponent],
  template: `
    <div class="grid grid-nogutter gap-3">
      <div class="col-9">
        <eamx-skeleton height="250px" />
      </div>
      <div class="col-3">
        <eamx-skeleton height="150px" />
        <eamx-skeleton height="150px" />
      </div>
    </div>
  `,

  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ViewIssueSkeleton {}
