import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CardImports } from '@eam-js/components/card';
import { SkeletonComponent } from '@eam-js/components/skeleton';

@Component({
  selector: 'account-card-skeleton',
  imports: [...CardImports, SkeletonComponent],
  template: `<eamx-card appearance="outlined" class="w-full">
    <eamx-card-content class="flex flex-col gap-1">
      <eamx-skeleton height="28px" width="90px" />
      <eamx-skeleton height="24px" width="150px" />
      <eamx-skeleton height="18px" width="120px" />

      <div class="flex justify-between">
        <eamx-skeleton height="18px" width="45px" />
        <eamx-skeleton height="18px" width="60px" />
      </div>
    </eamx-card-content>
  </eamx-card>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccountCardSkeleton {}
