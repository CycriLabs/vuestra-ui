import {
  booleanAttribute,
  Component,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { ClickOutside } from '@vuestra/components/click-outside';
import {
  CollectionSelectComponent,
  DataLoader,
} from '@vuestra/components/collection-select';
import { injectQuery } from '@vuestra/core/http';
import { PersonDto } from '@vuestra/persons/api';
import { PersonsClient, PersonsRepository } from '@vuestra/persons/data-access';
import { PersonAvatar, PersonAvatarModel } from './person-avatar';
import { PersonAvatarLazy } from './person-avatar-lazy';

/**
 * A person that a click turns into a search to pick another one. Without a
 * person, the projected `[personPickerEmpty]` content is shown, e.g. an
 * "Unassigned" placeholder.
 *
 * @example
 * <person-picker showName [personId]="assignee" (selected)="assign($event)">
 *   <span personPickerEmpty>Unassigned</span>
 * </person-picker>
 */
@Component({
  selector: 'person-picker',
  imports: [
    ClickOutside,
    CollectionSelectComponent,
    PersonAvatarLazy,
    PersonAvatar,
  ],
  template: `
    @if (selectMode()) {
      <vx-collection-select
        bindLabel="email"
        filterProperty="email"
        orderByProperty="email"
        placeholder="Pick a person"
        [dataLoader]="personLoader"
        [value]="personQuery.data()"
        (clickOutside)="selectMode.set(false)"
        (selectedItems)="onSelect($event)"
      />
    } @else if (personId(); as personId) {
      <person-avatar-lazy
        cardTrigger="hover"
        [personId]="personId"
        [showInfo]="showInfo()"
        [showName]="showName()"
        (click)="onSelectMode()"
      />
    } @else {
      <button
        class="flex max-w-full cursor-pointer items-center disabled:cursor-default"
        type="button"
        [disabled]="readonly()"
        (click)="onSelectMode()"
      >
        <ng-content select="[personPickerEmpty]">
          <person-avatar
            [person]="unknown()"
            [showInfo]="showInfo()"
            [showName]="showName()"
          />
        </ng-content>
      </button>
    }
  `,
  host: {
    class: 'block min-w-0',
    '(document:keydown.escape)': 'onEscape($event)',
  },
})
export class PersonPicker {
  readonly personId = input<string>();
  /** Shows name and email next to the avatar. */
  readonly showInfo = input(false, { transform: booleanAttribute });
  /** Shows the name next to the avatar, with the email as tooltip. */
  readonly showName = input(false, { transform: booleanAttribute });

  /** Shows the person without the possibility to pick another one. */
  readonly readonly = input(false, { transform: booleanAttribute });

  readonly selected = output<PersonDto | undefined>();

  private readonly client = inject(PersonsClient);
  private readonly repository = inject(PersonsRepository);

  protected readonly personQuery = injectQuery(() => ({
    ...this.repository.person(this.personId()!),
    enabled: !!this.personId(),
  }));

  protected readonly unknown = computed<PersonAvatarModel>(() => ({
    // TODO: add translation support
    firstName: 'Unknown',
    lastName: '',
    email: '',
  }));

  protected readonly selectMode = signal(false);
  protected readonly personLoader: DataLoader<PersonDto> = params =>
    this.client.read({ ...params });

  /** Cancels picking; the prevented default tells others to ignore it. */
  protected onEscape(event: Event) {
    if (this.selectMode() && !event.defaultPrevented) {
      event.preventDefault();
      this.selectMode.set(false);
    }
  }

  onSelectMode() {
    if (!this.readonly()) {
      this.selectMode.set(true);
    }
  }

  onSelect(selectedItems: PersonDto | undefined) {
    this.selected.emit(selectedItems);
    this.selectMode.set(false);
  }
}
