import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { apply, form } from '@angular/forms/signals';
import { PropertyDefinition } from '@vuestra/properties/api';
import { createPropertyValues, propertiesSchema } from './properties-schema';

const DEFINITIONS: PropertyDefinition[] = [
  { key: 'note', name: 'Note', type: 'TEXT', required: true, maxLength: 5 },
  { key: 'size', name: 'Size', type: 'NUMBER', min: 10, max: 50 },
  { key: 'link', name: 'Link', type: 'URL' },
  {
    key: 'docking',
    name: 'Docking',
    type: 'MULTI_SELECT',
    required: true,
    options: [{ value: 'hdmi', label: 'HDMI' }],
  },
  { key: 'monitor', name: 'Monitor', type: 'CHECKBOX', required: true },
];

function createForm(ignoreRequired = false) {
  return TestBed.runInInjectionContext(() =>
    form(signal({ properties: createPropertyValues(DEFINITIONS) }), path =>
      apply(path.properties, propertiesSchema(DEFINITIONS, { ignoreRequired }))
    )
  );
}

describe('propertiesSchema', () => {
  it('validates the values by their definitions', () => {
    const f = createForm();
    f.properties['note']().value.set('too long');
    f.properties['size']().value.set(5);
    f.properties['link']().value.set('example.com');

    expect(f.properties['note']().errors()[0]?.kind).toBe('maxLength');
    expect(f.properties['size']().errors()[0]?.kind).toBe('min');
    expect(f.properties['link']().errors()[0]?.kind).toBe('pattern');
    expect(f.properties['docking']().errors()[0]?.kind).toBe('required');
    // a required checkbox may stay unchecked
    expect(f.properties['monitor']().errors()).toEqual([]);

    f.properties['link']().value.set('https://example.com');
    expect(f.properties['link']().errors()).toEqual([]);
  });

  it('can ignore required properties', () => {
    const f = createForm(true);

    expect(f.properties['note']().errors()).toEqual([]);
    expect(f.properties['docking']().errors()).toEqual([]);
  });
});
