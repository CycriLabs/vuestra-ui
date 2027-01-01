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

        @if (showName()) {
          <vx-skeleton
            class="block w-30 max-w-full min-w-0"
            height="20px"
            type="rect"
            width="100%"
          />
        } @else if (showInfo()) {
          <div class="flex min-w-0 flex-col gap-1">
            <vx-skeleton
              class="block w-30 max-w-full min-w-0"
              height="20px"
              type="rect"
              width="100%"
            />
            <vx-skeleton
              class="block w-20 max-w-full min-w-0"
              height="16px"
              type="rect"
              width="100%"
            />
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
        [showName]="showName()"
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
  host: { class: 'block min-w-0' },
})
export class PersonAvatarLazy {
  readonly personId = input.required<string>();
  readonly cardTrigger = input<'hover' | 'click'>('click');
  /** Shows the name, and the email if there is one, next to the avatar. */
  readonly showInfo = input(false, { transform: booleanAttribute });
  /** Shows the name next to the avatar, with the email, if there is one, as tooltip. */
  readonly showName = input(false, { transform: booleanAttribute });

  private readonly repository = inject(PersonsRepository);

  protected readonly personQuery = injectQuery(() =>
    this.repository.person(this.personId())
  );
}
