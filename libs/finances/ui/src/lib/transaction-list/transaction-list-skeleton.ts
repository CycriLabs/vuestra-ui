import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RepeatPipe } from '@eam-js/components/repeat';
import { SkeletonComponent } from '@eam-js/components/skeleton';

@Component({
  imports: [RepeatPipe, SkeletonComponent],
  selector: 'transaction-list-skeleton',
  template: `
    @for (i of 6 | repeat; track i) {
      <div class="grid">
        <div class="col-6">
          <div class="d-flex align-items-center gap-3">
            <eamx-skeleton type="circle" size="28px" />

            <div>
              <eamx-skeleton className="mb-1" width="40px" height="19px" />
              <eamx-skeleton width="110px" height="16px" />
            </div>
          </div>
        </div>

        <div class="col-2">
          <eamx-skeleton type="eamx-chip" width="120px" height="26px" />
        </div>

        <div class="col-4 text-end">
          <eamx-skeleton
            className="d-inline-block"
            width="90px"
            height="28px"
          />
        </div>
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TransactionListSkeleton {}
