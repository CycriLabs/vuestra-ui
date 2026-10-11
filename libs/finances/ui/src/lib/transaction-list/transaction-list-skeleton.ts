import { Component } from '@angular/core';
import { RepeatPipe } from '@eam-js/components/repeat';
import { SkeletonComponent } from '@eam-js/components/skeleton';

@Component({
  selector: 'transaction-list-skeleton',
  imports: [RepeatPipe, SkeletonComponent],
  template: `
    <div class="flex flex-col gap-0.5">
      @for (i of 6 | repeat; track i) {
        <div
          class="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 px-3 py-2 md:grid-cols-[minmax(0,1fr)_14rem_9rem]"
        >
          <div class="flex items-center gap-3">
            <eamx-skeleton size="28px" type="circle" />

            <div>
              <eamx-skeleton className="mb-1" height="19px" width="140px" />
              <eamx-skeleton height="16px" width="110px" />
            </div>
          </div>

          <div class="hidden md:block">
            <eamx-skeleton height="22px" width="120px" />
          </div>

          <div class="text-end">
            <eamx-skeleton
              className="inline-block"
              height="24px"
              width="90px"
            />
          </div>
        </div>
      }
    </div>
  `,
})
export class TransactionListSkeleton {}
