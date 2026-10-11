import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  input,
} from '@angular/core';
import { Avatar } from '@eam-js/components/avatar';
import { PersonDto } from '@eam-js/persons/api';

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
          <span class="vx-text-sm vx-text-bold">
            {{ person().firstName }} {{ person().lastName }}
          </span>
          <span class="vx-text-muted-xs">
            {{ person().email }}
          </span>
        </div>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PersonAvatar {
  readonly person = input.required<PersonAvatarModel>();
  readonly showInfo = input(false, { transform: booleanAttribute });
  readonly size = input<'s' | 'm' | 'l' | 'xl'>('m');
}
