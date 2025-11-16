import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
} from '@angular/core';
import { AvatarComponent } from '@eam-js/components/avatar';
import { AvatarGroupComponent } from '@eam-js/components/avatar-group';
import { ApiErrorAvatar } from '@eam-js/components/notification';
import { PopoverModule } from '@eam-js/components/popover';
import { SkeletonComponent } from '@eam-js/components/skeleton';
import { injectQuery } from '@eam-js/core/http';
import { PersonCard } from '@eam-js/persons/shared';
import {
  PROJECTS_KEYS,
  ProjectsApiService,
} from '@eam-js/projects/data-access';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'project-team',
  imports: [
    ApiErrorAvatar,
    AvatarGroupComponent,
    AvatarComponent,
    PopoverModule,
    SkeletonComponent,
    PersonCard,
  ],
  template: `
    @if (teamQuery.isLoading()) {
      <eamx-avatar-group>
        <eamx-skeleton class="eamx-avatar border-0" size="28px" type="circle" />
        <eamx-skeleton class="eamx-avatar border-0" size="28px" type="circle" />
        <eamx-skeleton class="eamx-avatar border-0" size="28px" type="circle" />
        <eamx-skeleton class="eamx-avatar border-0" size="28px" type="circle" />
        <eamx-skeleton class="eamx-avatar border-0" size="28px" type="circle" />
      </eamx-avatar-group>
    } @else if (teamQuery.isError()) {
      <eamx-api-error-avatar [query]="teamQuery" />
    } @else if (teamQuery.isSuccess()) {
      <eamx-avatar-group>
        @for (member of teamQuery.data().data; track member.id) {
          <eamx-avatar
            class="mat-text-primary cursor-pointer"
            shape="circle"
            shortLabel="true"
            [eamxPopoverTriggerData]="{ member }"
            [eamxPopoverTriggerFor]="personPopover"
            [label]="member.firstName"
            [size]="'m'"
          />
        }
      </eamx-avatar-group>

      <ng-template #personPopover let-data>
        <person-card [person]="data.member" />
      </ng-template>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectTeam {
  readonly projectSlug = input.required<string>();

  private readonly service = inject(ProjectsApiService);

  protected readonly teamQuery = injectQuery(() => ({
    queryKey: PROJECTS_KEYS.projectTeam(this.projectSlug()),
    queryFn: () =>
      lastValueFrom(
        this.service.getProjectAssignees(this.projectSlug(), {
          collectionParams: {
            $top: 5,
          },
        })
      ),
    staleTime: 5 * 60 * 1000, // 5 minutes
    enabled: !!this.projectSlug(),
  }));
}
