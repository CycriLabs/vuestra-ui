import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form } from '@angular/forms/signals';
import {
  PropertyDefinition,
  PropertyDefinitionModel,
} from '@vuestra/properties/api';
import {
  PROPERTY_UNIT_MAX_LENGTH,
  propertyDefinitionSchema,
  toPropertyDefinitionModel,
  toSavePropertyDefinition,
} from './property-definition-model';

const ZONE: PropertyDefinition = {
  key: 'zone',
  name: 'Zone',
  type: 'SELECT',
  required: true,
  position: 1,
  options: [
    { value: 'quiet', label: 'Quiet' },
    { value: 'team', label: 'Team' },
  ],
  defaultValue: 'quiet',
};

describe('property definition model', () => {
  it('creates an empty model of a type', () => {
    expect(toPropertyDefinitionModel(null, 'NUMBER')).toEqual({
      name: '',
      description: '',
      type: 'NUMBER',
      required: false,
      placeholder: '',
      defaultValue: null,
      min: null,
      max: null,
      step: null,
      unit: '',
      maxLength: null,
      rows: null,
      options: [],
    });
  });

  it('saves a selection with its options, new ones without value', () => {
    const model = toPropertyDefinitionModel(ZONE);
    model.options.push({ value: null, label: ' Phone booth ' });
    model.description = '  ';

    expect(toSavePropertyDefinition(model)).toEqual({
      name: 'Zone',
      type: 'SELECT',
      required: true,
      defaultValue: 'quiet',
      options: [
        { value: 'quiet', label: 'Quiet' },
        { value: 'team', label: 'Team' },
        { label: 'Phone booth' },
      ],
    });
  });

  it('saves only the settings of the type', () => {
    const model: PropertyDefinitionModel = {
      ...toPropertyDefinitionModel(null, 'NUMBER'),
      name: ' Screen size ',
      min: 10,
      max: 50,
      unit: 'inch',
      maxLength: 20,
      options: [{ value: null, label: 'ignored' }],
    };

    expect(toSavePropertyDefinition(model)).toEqual({
      name: 'Screen size',
      type: 'NUMBER',
      required: false,
      min: 10,
      max: 50,
      unit: 'inch',
    });
  });

  describe('schema', () => {
    function createForm(model: PropertyDefinitionModel, typeFixed = false) {
      return TestBed.runInInjectionContext(() =>
        form(
          signal(model),
          propertyDefinitionSchema(() => typeFixed)
        )
      );
    }

    it('requires a name', () => {
      const f = createForm(toPropertyDefinitionModel(null));

      expect(f.name().errors()[0]?.kind).toBe('required');
    });

    it('requires distinct option labels for selections', () => {
      const f = createForm({
        ...toPropertyDefinitionModel(ZONE),
        options: [
          { value: 'quiet', label: 'Quiet' },
          { value: null, label: 'quiet ' },
        ],
      });

      expect(f.options[1].label().errors()[0]?.kind).toBe('duplicate');
    });

    it('requires an option for selections', () => {
      const f = createForm({ ...toPropertyDefinitionModel(ZONE), options: [] });

      expect(f.options().errors()[0]?.kind).toBe('noOptions');
      f.type().value.set('TEXT');
      expect(f.options().errors()).toEqual([]);
    });

    it('keeps max at least min', () => {
      const f = createForm({
        ...toPropertyDefinitionModel(null, 'NUMBER'),
        name: 'Size',
        min: 10,
        max: 5,
      });

      expect(f.max().errors()[0]?.kind).toBe('min');
    });

    it('limits the unit to the length of the backend', () => {
      const f = createForm({
        ...toPropertyDefinitionModel(null, 'NUMBER'),
        name: 'Size',
        unit: 'x'.repeat(PROPERTY_UNIT_MAX_LENGTH),
      });
      expect(f.unit().errors()).toEqual([]);

      f.unit().value.set('x'.repeat(PROPERTY_UNIT_MAX_LENGTH + 1));
      expect(f.unit().errors()[0]?.kind).toBe('maxLength');
      expect(PROPERTY_UNIT_MAX_LENGTH).toBe(20);
    });

    it('fixes the type of existing definitions', () => {
      expect(
        createForm(toPropertyDefinitionModel(ZONE), true).type().disabled()
      ).toBe(true);
      expect(
        createForm(toPropertyDefinitionModel(null)).type().disabled()
      ).toBe(false);
    });
  });
});
