import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
} from '@angular/core';
import { ApiErrorBox } from '@eam-js/components/notification';
import { PopoverModule } from '@eam-js/components/popover';
import { SkeletonComponent } from '@eam-js/components/skeleton';
import { injectQuery } from '@eam-js/core/http';
import { PERSONS_KEYS, PersonsApiService } from '@eam-js/persons/data-access';
import { lastValueFrom } from 'rxjs';
import { PersonAvatar } from './person-avatar';
import { PersonCard } from './person-card';

@Component({
  selector: 'person-avatar-lazy',
  imports: [
    ApiErrorBox,
    PopoverModule,
    SkeletonComponent,
    PersonAvatar,
    PersonCard,
  ],
  template: `
    @if (personQuery.isLoading()) {
      <div class="d-flex gap-2 align-items-center">
        <eamx-skeleton size="2rem" type="circle" />

        @if (showInfo()) {
          <div class="d-flex flex-column gap-1">
            <eamx-skeleton height="20px" type="rect" width="120px" />
            <eamx-skeleton height="16px" type="rect" width="80px" />
          </div>
        }
      </div>
    } @else if (personQuery.isError()) {
      <eamx-api-error-box [query]="personQuery" />
    } @else if (personQuery.isSuccess()) {
      <person-avatar
        class="cursor-pointer"
        size="m"
        [eamxPopoverTriggerFor]="personPopover"
        [person]="personQuery.data()"
        [showInfo]="showInfo()"
      />

      <ng-template #personPopover>
        <person-card [person]="personQuery.data()" />
      </ng-template>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PersonAvatarLazy {
  readonly personId = input.required<string>();
  readonly showInfo = input(false, { transform: booleanAttribute });

  private readonly service = inject(PersonsApiService);

  protected readonly personQuery = injectQuery(() => ({
    queryKey: PERSONS_KEYS.person(this.personId()),
    queryFn: () => lastValueFrom(this.service.readOne(this.personId())),
    staleTime: 5 * 60 * 1000, // 5 minutes
    enabled: !!this.personId(),
  }));
}
