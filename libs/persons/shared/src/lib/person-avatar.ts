import { booleanAttribute, Component, input } from '@angular/core';
import { Avatar } from '@vuestra/components/avatar';
import { Tooltip } from '@vuestra/components/tooltip';
import { PersonDto } from '@vuestra/persons/api';

export type PersonAvatarModel = Pick<
  PersonDto,
  'firstName' | 'lastName' | 'email'
>;

@Component({
  selector: 'person-avatar',
  imports: [Avatar, Tooltip],
  template: `
    <div class="flex min-w-0 items-center gap-2">
      <vx-avatar
        class="text-primary"
        shape="circle"
        shortLabel="true"
        [label]="person().firstName"
        [size]="size()"
      />

      @if (showInfo()) {
        <div class="flex min-w-0 flex-col">
          <span class="truncate text-sm font-bold">
            {{ person().firstName }} {{ person().lastName }}
          </span>
          <span class="text-muted-foreground truncate text-xs">
            {{ person().email }}
          </span>
        </div>
      } @else if (showName()) {
        <span class="min-w-0 truncate text-sm" [vxTooltip]="person().email">
          {{ person().firstName }} {{ person().lastName }}
        </span>
      }
    </div>
  `,
})
export class PersonAvatar {
  readonly person = input.required<PersonAvatarModel>();
  /** Shows name and email next to the avatar. */
  readonly showInfo = input(false, { transform: booleanAttribute });
  /** Shows the name next to the avatar, with the email as tooltip. */
  readonly showName = input(false, { transform: booleanAttribute });
  readonly size = input<'s' | 'm' | 'l' | 'xl'>('m');
}
