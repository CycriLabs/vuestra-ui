import { Component } from '@angular/core';
import { CardImports } from '@vuestra/components/card';
import { SkeletonComponent } from '@vuestra/components/skeleton';

@Component({
  selector: 'organization-card-skeleton',
  imports: [CardImports, SkeletonComponent],
  template: `<vx-card class="w-full gap-4 py-4">
    <vx-card-header class="gap-1 px-4">
      <vx-skeleton height="18px" width="160px" />
      <vx-skeleton height="14px" width="90px" />
    </vx-card-header>
    <vx-card-content class="flex items-center gap-2 px-4">
      <vx-skeleton height="22px" width="70px" />
    </vx-card-content>
  </vx-card>`,
  host: { class: 'block' },
})
export class OrganizationCardSkeleton {}
