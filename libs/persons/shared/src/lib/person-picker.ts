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
import { CollectionSelectComponent } from '@vuestra/components/collection-select';
import { SelectLabelDef, SelectOptionDef } from '@vuestra/components/select';
import { injectQuery } from '@vuestra/core/http';
import { personName, PersonSummaryDto } from '@vuestra/persons/api';
import { PersonsClient, PersonsRepository } from '@vuestra/persons/data-access';
import { PersonAvatar, PersonAvatarModel } from './person-avatar';
import { PersonAvatarLazy } from './person-avatar-lazy';
import { personLoader } from './person-loader';

/**
 * A person that a click turns into a search to pick another one. Without a
 * person, the projected `[personPickerEmpty]` content is shown, e.g. an
 * "Unassigned" placeholder.
 *
 * @example
 * <person-picker showName placeholder="Pick a person" [personId]="assignee" (selected)="assign($event)">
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
    SelectLabelDef,
    SelectOptionDef,
  ],
  template: `
    @if (selectMode()) {
      <vx-collection-select
        bindLabel="firstName"
        [dataLoader]="personLoader"
        [placeholder]="placeholder()"
        [value]="personQuery.data()"
        (clickOutside)="selectMode.set(false)"
        (selectedItems)="onSelect($event)"
      >
        <ng-template let-person vxSelectLabel>{{ name(person) }}</ng-template>
        <ng-template let-person vxSelectOption>
          <span class="block truncate">{{ name(person) }}</span>
          @if (person.email) {
            <span class="text-muted-foreground block truncate text-xs">
              {{ person.email }}
            </span>
          }
        </ng-template>
      </vx-collection-select>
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
  /** Shown while picking, as long as there is no person. */
  readonly placeholder = input('');
  /** Shows the name, and the email if there is one, next to the avatar. */
  readonly showInfo = input(false, { transform: booleanAttribute });
  /** Shows the name next to the avatar, with the email, if there is one, as tooltip. */
  readonly showName = input(false, { transform: booleanAttribute });

  /** Shows the person without the possibility to pick another one. */
  readonly readonly = input(false, { transform: booleanAttribute });

  readonly selected = output<PersonSummaryDto | undefined>();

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
  protected readonly name = personName;
  protected readonly personLoader = personLoader(this.client);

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

  onSelect(selectedItems: PersonSummaryDto | undefined) {
    this.selected.emit(selectedItems);
    this.selectMode.set(false);
  }
}
