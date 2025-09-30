import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RepeatPipe } from '@eam-js/components/repeat';
import { SkeletonComponent } from '@eam-js/components/skeleton';

@Component({
  selector: 'transaction-list-skeleton',
  imports: [RepeatPipe, SkeletonComponent],
  template: `
    @for (i of 6 | repeat; track i) {
      <div class="grid">
        <div class="col-6">
          <div class="d-flex align-items-center gap-3">
            <eamx-skeleton size="28px" type="circle" />

            <div>
              <eamx-skeleton className="mb-1" height="19px" width="40px" />
              <eamx-skeleton height="16px" width="110px" />
            </div>
          </div>
        </div>

        <div class="col-2">
          <eamx-skeleton height="26px" type="eamx-chip" width="120px" />
        </div>

        <div class="col-4 text-end">
          <eamx-skeleton
            className="d-inline-block"
            height="28px"
            width="90px"
          />
        </div>
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TransactionListSkeleton {}
