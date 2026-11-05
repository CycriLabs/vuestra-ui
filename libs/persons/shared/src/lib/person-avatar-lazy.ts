import { booleanAttribute, Component, inject, input } from '@angular/core';
import { ApiErrorAvatar } from '@vuestra/components/notification';
import { PopoverModule } from '@vuestra/components/popover';
import { SkeletonComponent } from '@vuestra/components/skeleton';
import { injectQuery } from '@vuestra/core/http';
import { PersonsRepository } from '@vuestra/persons/data-access';
import { PersonAvatar } from './person-avatar';
import { PersonCard } from './person-card';

@Component({
  selector: 'person-avatar-lazy',
  imports: [
    ApiErrorAvatar,
    PopoverModule,
    SkeletonComponent,
    PersonAvatar,
    PersonCard,
  ],
  template: `
    @if (personQuery.isLoading()) {
      <div class="flex items-center gap-2">
        <vx-skeleton size="2rem" type="circle" />

        @if (showInfo()) {
          <div class="flex flex-col gap-1">
            <vx-skeleton height="20px" type="rect" width="120px" />
            <vx-skeleton height="16px" type="rect" width="80px" />
          </div>
        }
      </div>
    } @else if (personQuery.isError()) {
      <vx-api-error-avatar [query]="personQuery" />
    } @else if (personQuery.isSuccess()) {
      <person-avatar
        class="cursor-pointer"
        size="m"
        [person]="personQuery.data()"
        [showInfo]="showInfo()"
        [vxPopoverHideDelay]="1000"
        [vxPopoverShowDelay]="1000"
        [vxPopoverTriggerFor]="personPopover"
        [vxPopoverTriggerMode]="cardTrigger()"
      />

      <ng-template #personPopover>
        <person-card [person]="personQuery.data()" />
      </ng-template>
    }
  `,
})
export class PersonAvatarLazy {
  readonly personId = input.required<string>();
  readonly cardTrigger = input<'hover' | 'click'>('click');
  readonly showInfo = input(false, { transform: booleanAttribute });

  private readonly repository = inject(PersonsRepository);

  protected readonly personQuery = injectQuery(() =>
    this.repository.person(this.personId())
  );
}
