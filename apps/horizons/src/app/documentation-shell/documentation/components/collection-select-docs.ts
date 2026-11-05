import { Component, signal } from '@angular/core';
import {
  CollectionSelectComponent,
  DataLoader,
} from '@vuestra/components/collection-select';
import { FormFieldImports } from '@vuestra/components/form-field';
import { SelectOptionDef } from '@vuestra/components/select';
import { delay, of } from 'rxjs';
import { DemoComponents } from '../../../../components/demo-components';

interface Person {
  id: number;
  name: string;
  team: string;
}

const FIRST_NAMES = [
  'Alice',
  'Bob',
  'Carla',
  'Dan',
  'Eva',
  'Finn',
  'Greta',
  'Hugo',
  'Ida',
  'Jonas',
];
const LAST_NAMES = ['Becker', 'Klein', 'Meyer', 'Schmidt', 'Wolf'];
const TEAMS = ['Design', 'Engineering', 'Sales', 'Support'];

const PEOPLE: Person[] = LAST_NAMES.flatMap((last, i) =>
  FIRST_NAMES.map((first, j) => ({
    id: i * FIRST_NAMES.length + j + 1,
    name: `${first} ${last}`,
    team: TEAMS[(i + j) % TEAMS.length],
  }))
).sort((a, b) => a.name.localeCompare(b.name));

/** Pretends to be a backend collection endpoint. */
const loadPeople: DataLoader<Person> = request => {
  const search = (request.filter?.[0]?.value ?? '').toLowerCase();
  const matches = PEOPLE.filter(person =>
    person.name.toLowerCase().includes(search)
  );
  const skip = request.$skip ?? 0;
  const data = matches.slice(skip, skip + (request.$top ?? 10));
  return of({
    data,
    meta: {
      count: data.length,
      filterCount: matches.length,
      totalCount: PEOPLE.length,
    },
  }).pipe(delay(400));
};

@Component({
  imports: [
    CollectionSelectComponent,
    DemoComponents,
    FormFieldImports,
    SelectOptionDef,
  ],
  template: `
    <demo-container>
      <demo-title>Collection Select Component</demo-title>
      <demo-description>
        The <code>vx-collection-select</code> component is a
        <code>vx-select</code> for large collections from the backend. It loads
        10 items at a time, the next ones when the list is scrolled to the end,
        and searches on the server while the user types.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <vx-form-field class="max-w-sm">
          <label for="collection-select-person" vxLabel>Assignee</label>
          <vx-collection-select
            id="collection-select-person"
            placeholder="Select a person"
            [dataLoader]="loadPeople"
            [(value)]="person"
          />
          <vx-hint>{{ people.length }} people, loaded 10 at a time.</vx-hint>
        </vx-form-field>
        <p class="mt-3 text-sm">Selected: {{ person()?.name ?? '–' }}</p>
      </demo-section>

      <demo-section id="option-template" title="Option Template">
        <vx-form-field class="max-w-sm">
          <label for="collection-select-team" vxLabel>Reviewer</label>
          <vx-collection-select
            id="collection-select-team"
            placeholder="Select a person"
            [dataLoader]="loadPeople"
          >
            <ng-template let-person vxSelectOption>
              <span class="flex flex-col">
                {{ person.name }}
                <span class="text-muted-foreground text-xs">{{
                  person.team
                }}</span>
              </span>
            </ng-template>
          </vx-collection-select>
        </vx-form-field>
      </demo-section>

      <demo-section id="data-loader" title="Data Loader">
        <p class="mb-3 text-sm">
          The loader gets the page (<code>$skip</code>, <code>$top</code>), the
          sort and, while the user types, a <code>filter</code> on
          <code>filterProperty</code>. It returns a <code>CollectionDto</code>,
          e.g. straight from the backend.
        </p>
        <docs-code-block language="ts" [code]="loaderExample" />
      </demo-section>

      <api-docs>
        <ul>
          <li>
            <code>dataLoader</code>: DataLoader&lt;T&gt; - Loads a page of the
            collection
          </li>
          <li>
            <code>bindLabel</code>: string - Property shown as label (default:
            <code>name</code>)
          </li>
          <li>
            <code>filterProperty</code>, <code>orderByProperty</code>: string -
            Property to search in and to sort by (default: <code>name</code>)
          </li>
          <li>
            <code>value</code>: model&lt;T | null&gt; - The selected item; also
            works with <code>[formField]</code>
          </li>
          <li>
            <code>multiple</code>, <code>showClear</code> (default:
            <code>true</code>), <code>disabled</code>, <code>readonly</code>,
            <code>required</code>: boolean
          </li>
          <li>
            <code>placeholder</code>, <code>id</code>: string;
            <code>size</code>: the size of <code>vx-select</code>
          </li>
          <li>
            <code>selectedItems</code>: output - The selection changed;
            <code>touch</code>: output - The select was left
          </li>
          <li>
            <code>&lt;ng-template vxSelectOption&gt;</code>,
            <code>&lt;ng-template vxSelectLabel&gt;</code> - Render the options
            and the selected label, like in <code>vx-select</code>
          </li>
        </ul>
        <p class="mt-2">Accessibility:</p>
        <ul>
          <li>
            It inherits the keyboard support and roles of
            <code>vx-select</code>; label it with a
            <code>vx-form-field</code> label and an <code>id</code>.
          </li>
        </ul>
      </api-docs>
    </demo-container>
  `,
})
export class CollectionSelectDocs {
  protected readonly people = PEOPLE;
  protected readonly loadPeople = loadPeople;
  protected readonly person = signal<Person | null>(null);

  protected readonly loaderExample = `const loadPeople: DataLoader<Person> = request =>
  // e.g. ?$skip=10&$top=10&$sort=name,asc&filter=…
  this.http.get<CollectionDto<Person>>('/api/people', {
    params: toHttpParams(request),
  });`;
}
