import { Component } from '@angular/core';
import { SkeletonComponent } from '@vuestra/components/skeleton';

@Component({
  selector: 'account-card-mini-skeleton',
  imports: [SkeletonComponent],
  template: `<div class="flex items-center gap-2 px-2 py-1.5">
    <vx-skeleton size="28px" type="circle" />

    <div class="flex grow flex-col gap-1">
      <div class="flex items-center gap-2">
        <vx-skeleton class="grow" height="20px" />
        <vx-skeleton height="20px" width="72px" />
      </div>

      <vx-skeleton height="14px" width="96px" />
    </div>
  </div>`,
})
export class AccountCardMiniSkeleton {}
