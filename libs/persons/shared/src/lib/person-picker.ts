import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { ClickOutside } from '@eam-js/components/click-outside';
import {
  CollectionSelectComponent,
  DataLoader,
} from '@eam-js/components/collection-select';
import { injectQuery } from '@eam-js/core/http';
import { PersonDto } from '@eam-js/persons/api';
import { PersonsClient, PersonsRepository } from '@eam-js/persons/data-access';
import { PersonAvatar, PersonAvatarModel } from './person-avatar';
import { PersonAvatarLazy } from './person-avatar-lazy';

@Component({
  selector: 'person-picker',
  imports: [
    ClickOutside,
    CollectionSelectComponent,
    PersonAvatarLazy,
    PersonAvatar,
  ],
  template: `
    @if (!selectMode() && personId(); as personId) {
      <person-avatar-lazy
        cardTrigger="hover"
        [personId]="personId"
        [showInfo]="showInfo()"
        (click)="onSelectMode()"
      />
    } @else if (!selectMode()) {
      <person-avatar
        class="cursor-pointer"
        [person]="unknown()"
        [showInfo]="showInfo()"
        (click)="onSelectMode()"
      />
    } @else if (selectMode()) {
      <eamx-collection-select
        bindLabel="email"
        filterProperty="email"
        orderByProperty="email"
        [dataLoader]="personLoader"
        [placeholder]="'Pick a person'"
        [selected]="personQuery.data()"
        (clickOutside)="selectMode.set(false)"
        (selectedItems)="onSelect($event)"
      />
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PersonPicker {
  readonly personId = input<string>();
  readonly showInfo = input(false, { transform: booleanAttribute });

  readonly selected = output<PersonDto>();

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

  onSelectMode() {
    this.selectMode.set(true);
  }

  onSelect(selectedItems: PersonDto[]) {
    if (selectedItems.length !== 1) {
      return;
    }

    this.selected.emit(selectedItems[0]);
    this.selectMode.set(false);
  }
}
