import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatCard, MatCardContent } from '@angular/material/card';
import { SkeletonComponent } from '@eam-js/components/skeleton';

@Component({
  selector: 'account-card-skeleton',
  imports: [MatCard, MatCardContent, SkeletonComponent],
  template: `<mat-card appearance="outlined" class="w-100">
    <mat-card-content class="d-flex flex-column gap-1">
      <eamx-skeleton height="28px" width="90px" />
      <eamx-skeleton height="24px" width="150px" />
      <eamx-skeleton height="18px" width="120px" />

      <div class="d-flex justify-content-between">
        <eamx-skeleton height="18px" width="45px" />
        <eamx-skeleton height="18px" width="60px" />
      </div>
    </mat-card-content>
  </mat-card>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccountCardSkeleton {}
