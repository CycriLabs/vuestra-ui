import { Component } from '@angular/core';
import { CardImports } from '@vuestra/components/card';
import { SkeletonComponent } from '@vuestra/components/skeleton';

@Component({
  selector: 'account-card-skeleton',
  imports: [CardImports, SkeletonComponent],
  template: `<vx-card class="w-full gap-4 py-4">
    <vx-card-header class="gap-3 px-4">
      <vx-skeleton class="order-first" size="28px" type="circle" />
      <div class="flex flex-col gap-1">
        <vx-skeleton height="18px" width="140px" />
        <vx-skeleton height="14px" width="100px" />
      </div>
    </vx-card-header>
    <vx-card-content class="flex flex-col gap-1 px-4">
      <vx-skeleton height="14px" width="60px" />
      <vx-skeleton height="32px" width="160px" />
    </vx-card-content>
  </vx-card>`,
  host: { class: 'block' },
})
export class AccountCardSkeleton {}
