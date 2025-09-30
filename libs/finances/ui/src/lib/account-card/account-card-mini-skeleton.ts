import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SkeletonComponent } from '@eam-js/components/skeleton';

@Component({
  selector: 'account-card-mini-skeleton',
  imports: [SkeletonComponent],
  template: `<div class="d-flex align-items-center gap-2">
    <eamx-skeleton size="32px" type="circle" />

    <div class="d-flex flex-column flex-grow-1">
      <div class="d-flex align-items-center mb-1 gap-2">
        <eamx-skeleton class="flex-grow-1" height="24px" />
        <eamx-skeleton height="16px" width="40px" />
      </div>

      <eamx-skeleton height="18px" />
    </div>
  </div>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccountCardMiniSkeleton {}
