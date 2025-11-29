import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PersonDto } from '@eam-js/persons/api';
import { PersonAvatar } from './person-avatar';

@Component({
  selector: 'person-card',
  imports: [RouterLink, PersonAvatar],
  template: `
    <a
      class="flex gap-4 items-center"
      [routerLink]="['/organizations/persons', person().id]"
    >
      <person-avatar showInfo="true" [person]="person()" />
    </a>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PersonCard {
  readonly person = input.required<PersonDto>();
}
