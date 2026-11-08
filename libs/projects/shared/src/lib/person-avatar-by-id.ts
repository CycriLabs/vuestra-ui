import {
  booleanAttribute,
  Component,
  computed,
  inject,
  input,
} from '@angular/core';
import { injectQuery } from '@vuestra/core/http';
import { PersonsRepository } from '@vuestra/persons/data-access';
import { PersonInitialAvatar } from '@vuestra/projects/ui';

/** Full name of a person, e.g. "Alice Smith". */
export function personName(person: {
  firstName: string;
  lastName?: string | null;
}): string {
  return [person.firstName, person.lastName].filter(Boolean).join(' ');
}

/**
 * Loads a person and shows the initial avatar with the full name. Without a
 * person ID, it shows the empty "Unassigned" avatar.
 */
@Component({
  selector: 'person-avatar-by-id',
  imports: [PersonInitialAvatar],
  template: `
    <person-initial-avatar
      [emptyLabel]="emptyLabel()"
      [name]="name()"
      [showName]="showName()"
    />
  `,
  host: { class: 'inline-flex min-w-0' },
})
export class PersonAvatarById {
  readonly personId = input<string | null | undefined>();
  readonly showName = input(false, { transform: booleanAttribute });
  /** Label without a person; defaults to "Unassigned". */
  readonly emptyLabel = input<string>();

  private readonly repository = inject(PersonsRepository);

  protected readonly personQuery = injectQuery(() => ({
    ...this.repository.person(this.personId() ?? ''),
    enabled: !!this.personId(),
  }));

  protected readonly name = computed(() => {
    const person = this.personQuery.data();
    if (person) {
      return personName(person);
    }
    if (this.personQuery.isError()) {
      return '?';
    }
    // keep the slot filled while loading or if the person is gone
    return this.personId() ? '…' : null;
  });
}
