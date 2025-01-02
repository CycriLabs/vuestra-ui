import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SkeletonComponent } from '@eam-js/components/skeleton';

@Component({
  imports: [SkeletonComponent],
  selector: 'account-card-skeleton',
  template: `<div class="d-flex align-items-center mb-3">
    <eamx-skeleton type="circle" size="32px" className="mr-2" />

    <div class="flex-grow-1">
      <eamx-skeleton height="16px" className="mb-2" />
      <eamx-skeleton height="16px" />
    </div>
  </div>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccountCardSkeletonComponent {}
