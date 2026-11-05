import { booleanAttribute, Component, input } from '@angular/core';
import { Avatar } from '@vuestra/components/avatar';
import { PersonDto } from '@vuestra/persons/api';

export type PersonAvatarModel = Pick<
  PersonDto,
  'firstName' | 'lastName' | 'email'
>;

@Component({
  selector: 'person-avatar',
  imports: [Avatar],
  template: `
    <div class="flex items-center gap-2">
      <vx-avatar
        class="text-primary"
        shape="circle"
        shortLabel="true"
        [label]="person().firstName"
        [size]="size()"
      />

      @if (showInfo()) {
        <div class="flex flex-col">
          <span class="text-sm font-bold">
            {{ person().firstName }} {{ person().lastName }}
          </span>
          <span class="text-muted-foreground text-xs">
            {{ person().email }}
          </span>
        </div>
      }
    </div>
  `,
})
export class PersonAvatar {
  readonly person = input.required<PersonAvatarModel>();
  readonly showInfo = input(false, { transform: booleanAttribute });
  readonly size = input<'s' | 'm' | 'l' | 'xl'>('m');
}
