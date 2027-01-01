import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PersonSummaryDto } from '@vuestra/persons/api';
import { PersonAvatar } from './person-avatar';

@Component({
  selector: 'person-card',
  imports: [RouterLink, PersonAvatar],
  template: `
    <a
      class="flex items-center gap-4"
      [routerLink]="['/organizations/persons', person().id]"
    >
      <person-avatar showInfo="true" [person]="person()" />
    </a>
  `,
})
export class PersonCard {
  readonly person = input.required<PersonSummaryDto>();
}
