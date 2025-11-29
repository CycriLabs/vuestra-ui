import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RepeatPipe } from '@eam-js/components/repeat';
import { SkeletonComponent } from '@eam-js/components/skeleton';

@Component({
  selector: 'transaction-list-skeleton',
  imports: [RepeatPipe, SkeletonComponent],
  template: `
    <div class="flex flex-col gap-2">
      @for (i of 6 | repeat; track i) {
        <div class="grid grid-cols-12">
          <div class="col-span-6">
            <div class="flex items-center gap-3">
              <eamx-skeleton size="28px" type="circle" />

              <div>
                <eamx-skeleton className="mb-1" height="19px" width="40px" />
                <eamx-skeleton height="16px" width="110px" />
              </div>
            </div>
          </div>

          <div class="col-span-2">
            <eamx-skeleton height="26px" type="eamx-chip" width="120px" />
          </div>

          <div class="col-span-4 text-end">
            <eamx-skeleton
              className="inline-block"
              height="28px"
              width="90px"
            />
          </div>
        </div>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TransactionListSkeleton {}
