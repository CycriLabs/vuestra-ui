import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatCard, MatCardContent } from '@angular/material/card';
import { SkeletonComponent } from '@eam-js/components/skeleton';

@Component({
  imports: [MatCard, MatCardContent, SkeletonComponent],
  selector: 'account-card-skeleton',
  template: `<mat-card class="w-100" appearance="outlined">
    <mat-card-content class="d-flex flex-column gap-1">
      <eamx-skeleton width="90px" height="28px" />
      <eamx-skeleton width="150px" height="24px" />
      <eamx-skeleton width="120px" height="18px" />

      <div class="d-flex justify-content-between">
        <eamx-skeleton width="45px" height="18px" />
        <eamx-skeleton width="60px" height="18px" />
      </div>
    </mat-card-content>
  </mat-card>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccountCardSkeleton {}
