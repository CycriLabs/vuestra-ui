import { Component, inject, input } from '@angular/core';
import { Avatar } from '@vuestra/components/avatar';
import { AvatarGroup } from '@vuestra/components/avatar-group';
import { ApiErrorAvatar } from '@vuestra/components/notification';
import { PopoverModule } from '@vuestra/components/popover';
import { SkeletonComponent } from '@vuestra/components/skeleton';
import { injectQuery } from '@vuestra/core/http';
import { PersonCard } from '@vuestra/persons/shared';
import {
  PROJECTS_KEYS,
  ProjectsApiService,
} from '@vuestra/projects/data-access';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'project-team',
  imports: [
    ApiErrorAvatar,
    AvatarGroup,
    Avatar,
    PopoverModule,
    SkeletonComponent,
    PersonCard,
  ],
  template: `
    @if (teamQuery.isLoading()) {
      <vx-avatar-group>
        <vx-skeleton class="vx-avatar border-0" size="28px" type="circle" />
        <vx-skeleton class="vx-avatar border-0" size="28px" type="circle" />
        <vx-skeleton class="vx-avatar border-0" size="28px" type="circle" />
        <vx-skeleton class="vx-avatar border-0" size="28px" type="circle" />
        <vx-skeleton class="vx-avatar border-0" size="28px" type="circle" />
      </vx-avatar-group>
    } @else if (teamQuery.isError()) {
      <vx-api-error-avatar [query]="teamQuery" />
    } @else if (teamQuery.isSuccess()) {
      <vx-avatar-group>
        @for (member of teamQuery.data().data; track member.id) {
          <vx-avatar
            class="text-primary cursor-pointer"
            shape="circle"
            shortLabel="true"
            size="m"
            [label]="member.firstName"
            [vxPopoverTriggerData]="{ member }"
            [vxPopoverTriggerFor]="personPopover"
          />
        }
      </vx-avatar-group>

      <ng-template #personPopover let-data>
        <person-card [person]="data.member" />
      </ng-template>
    }
  `,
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
