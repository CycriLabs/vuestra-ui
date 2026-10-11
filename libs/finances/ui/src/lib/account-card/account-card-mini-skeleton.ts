import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SkeletonComponent } from '@eam-js/components/skeleton';

@Component({
  selector: 'account-card-mini-skeleton',
  imports: [SkeletonComponent],
  template: `<div class="flex items-center gap-2">
    <vx-skeleton size="32px" type="circle" />

    <div class="flex grow flex-col gap-1">
      <div class="flex items-center gap-2">
        <vx-skeleton class="grow" height="24px" />
        <vx-skeleton height="16px" width="40px" />
      </div>

      <vx-skeleton height="18px" />
    </div>
  </div>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccountCardMiniSkeleton {}
