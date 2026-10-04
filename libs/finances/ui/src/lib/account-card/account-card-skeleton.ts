import { Component } from '@angular/core';
import { CardImports } from '@eam-js/components/card';
import { SkeletonComponent } from '@eam-js/components/skeleton';

@Component({
  selector: 'account-card-skeleton',
  imports: [CardImports, SkeletonComponent],
  template: `<eamx-card class="w-full gap-4 py-4">
    <eamx-card-header class="gap-3 px-4">
      <eamx-skeleton class="order-first" size="28px" type="circle" />
      <div class="flex flex-col gap-1">
        <eamx-skeleton height="18px" width="140px" />
        <eamx-skeleton height="14px" width="100px" />
      </div>
    </eamx-card-header>
    <eamx-card-content class="flex flex-col gap-1 px-4">
      <eamx-skeleton height="14px" width="60px" />
      <eamx-skeleton height="32px" width="160px" />
    </eamx-card-content>
  </eamx-card>`,
  host: { class: 'block' },
})
export class AccountCardSkeleton {}
