import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CardImports } from '@eam-js/components/card';
import { SkeletonComponent } from '@eam-js/components/skeleton';

@Component({
  selector: 'account-card-skeleton',
  imports: [CardImports, SkeletonComponent],
  template: `<vx-card appearance="outlined" class="w-full">
    <vx-card-content class="flex flex-col gap-1">
      <vx-skeleton height="28px" width="90px" />
      <vx-skeleton height="24px" width="150px" />
      <vx-skeleton height="18px" width="120px" />

      <div class="flex justify-between">
        <vx-skeleton height="18px" width="45px" />
        <vx-skeleton height="18px" width="60px" />
      </div>
    </vx-card-content>
  </vx-card>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccountCardSkeleton {}
