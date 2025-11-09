import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  input,
} from '@angular/core';
import { AvatarComponent } from '@eam-js/components/avatar';
import { PersonDto } from '@eam-js/persons/api';

export type PersonAvatarModel = Pick<
  PersonDto,
  'firstName' | 'lastName' | 'email'
>;

@Component({
  selector: 'person-avatar',
  imports: [AvatarComponent],
  template: `
    <div class="d-flex gap-2 align-items-center">
      <eamx-avatar
        class="mat-text-primary"
        shape="circle"
        shortLabel="true"
        [label]="person().firstName"
        [size]="size()"
      />

      @if (showInfo()) {
        <div class="d-flex flex-column">
          <span class="text-medium-strong">
            {{ person().firstName }} {{ person().lastName }}
          </span>
          <span class="text-muted text-small">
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
