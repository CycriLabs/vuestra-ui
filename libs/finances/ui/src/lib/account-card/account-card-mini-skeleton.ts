import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SkeletonComponent } from '@eam-js/components/skeleton';

@Component({
  imports: [SkeletonComponent],
  selector: 'account-card-mini-skeleton',
  template: `<div class="d-flex align-items-center gap-2">
    <eamx-skeleton type="circle" size="32px" />

    <div class="d-flex flex-column flex-grow-1">
      <div class="d-flex align-items-center mb-1 gap-2">
        <eamx-skeleton height="24px" class="flex-grow-1" />
        <eamx-skeleton height="16px" width="40px" />
      </div>

      <eamx-skeleton height="18px" />
    </div>
  </div>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccountCardMiniSkeleton {}
