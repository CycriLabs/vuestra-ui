import { TestBed } from '@angular/core/testing';
import { PropertyDefinition } from '@vuestra/properties/api';
import { propertiesI18n } from '../testing/properties-i18n';
import { PropertyDefinitionsList } from './property-definitions-list';

const DEFINITIONS: PropertyDefinition[] = [
  { key: 'monitor', name: 'Monitor', type: 'CHECKBOX', required: true },
  {
    key: 'zone',
    name: 'Zone',
    type: 'SELECT',
    description: 'Where the desk is',
    options: [
      { value: 'quiet', label: 'Quiet' },
      { value: 'team', label: 'Team' },
    ],
  },
];

describe('PropertyDefinitionsList', () => {
  async function render(editable: boolean) {
    TestBed.configureTestingModule({ imports: [propertiesI18n()] });
    const fixture = TestBed.createComponent(PropertyDefinitionsList);
    fixture.componentRef.setInput('definitions', DEFINITIONS);
    fixture.componentRef.setInput('editable', editable);
    await fixture.whenStable();
    return fixture;
  }

  it('shows the definitions with type, required flag and options', async () => {
    const fixture = await render(false);
    const rows = Array.from<HTMLElement>(
      fixture.nativeElement.querySelectorAll(
        '[data-test="property-definition"]'
      )
    ).map(row =>
      Array.from(row.querySelectorAll('span, vx-tag'))
        .filter(part => !part.querySelector('span, vx-tag'))
        .map(part => part.textContent?.trim())
    );

    expect(rows).toEqual([
      ['Monitor', 'Yes/no', 'Required'],
      ['Zone', 'Selection', 'Quiet, Team', 'Where the desk is'],
    ]);
    expect(fixture.nativeElement.querySelector('button')).toBeNull();
  });

  it('emits edits and removals when editable', async () => {
    const fixture = await render(true);
    const edited: PropertyDefinition[] = [];
    const removed: PropertyDefinition[] = [];
    fixture.componentInstance.edit.subscribe(def => edited.push(def));
    fixture.componentInstance.remove.subscribe(def => removed.push(def));

    fixture.nativeElement
      .querySelector('[aria-label="Edit \\"Zone\\""]')
      .click();
    fixture.nativeElement
      .querySelector('[aria-label="Remove \\"Monitor\\""]')
      .click();

    expect(edited).toEqual([DEFINITIONS[1]]);
    expect(removed).toEqual([DEFINITIONS[0]]);
  });
});
