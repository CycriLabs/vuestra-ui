import { TranslocoTestingModule } from '@vuestra/core/i18n';

/**
 * Transloco with the English texts of the app's global `properties` and
 * `formErrors` translations, for the specs of the property components.
 */
export function propertiesI18n() {
  return TranslocoTestingModule.forRoot({
    langs: { en: PROPERTIES_TEST_TRANSLATIONS },
    translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
    preloadLangs: true,
  });
}

const PROPERTIES = {
  types: {
    TEXT: 'Text',
    TEXTAREA: 'Long text',
    NUMBER: 'Number',
    RANGE: 'Slider',
    DATE: 'Date',
    CHECKBOX: 'Yes/no',
    COLOR: 'Color',
    SELECT: 'Selection',
    MULTI_SELECT: 'Multiple selection',
    URL: 'Link',
  },
  yes: 'Yes',
  no: 'No',
  empty: '—',
  definitionForm: {
    name: 'Name',
    namePlaceholder: 'e.g. Monitor',
    type: 'Type',
    typeHint: 'The type cannot be changed once the property is saved.',
    description: 'Description',
    required: 'Required',
    min: 'Minimum',
    max: 'Maximum',
    step: 'Step',
    unit: 'Unit',
    unitPlaceholder: 'e.g. inch',
    maxLength: 'Maximum length',
    rows: 'Rows',
    placeholder: 'Placeholder',
    options: 'Options',
    optionLabel: 'Option',
    addOption: 'Add option',
    removeOption: 'Remove option',
    moveOption: 'Move option',
    noOptions: 'Add at least one option.',
    duplicateOption: 'This option exists already.',
    defaultValue: 'Default value',
    defaultHint: 'Used for new entries.',
    defaultOptionHint:
      'Used for new entries. New options can be the default once they are saved.',
  },
  definitionsList: {
    required: 'Required',
    move: 'Move "{{ name }}"',
    edit: 'Edit "{{ name }}"',
    remove: 'Remove "{{ name }}"',
  },
  filter: {
    only: 'Only with {{ name }}',
    from: '{{ name }} from',
    to: '{{ name }} to',
    fromPlaceholder: 'From',
    toPlaceholder: 'To',
    contains: 'Contains …',
    any: 'Any',
    reset: 'Reset filters',
  },
};

const FORM_ERRORS = {
  required: 'This field is required.',
  min: 'Please enter a value of at least {{min}}.',
  max: 'Please enter a value of at most {{max}}.',
  minDate: 'Please enter a date on or after {{minDate}}.',
  maxDate: 'Please enter a date on or before {{maxDate}}.',
  minLength: 'Please enter at least {{minLength}} characters.',
  maxLength: 'Please enter at most {{maxLength}} characters.',
  pattern: 'Please enter a value in the expected format.',
  email: 'Please enter a valid email address.',
  parse: 'Please enter a valid value.',
  invalid: 'Please enter a valid value.',
};

/**
 * The English texts the property components use, as in the app's global
 * translations; specs of other libraries add them to their own texts.
 */
export const PROPERTIES_TEST_TRANSLATIONS = {
  properties: PROPERTIES,
  formErrors: FORM_ERRORS,
};
