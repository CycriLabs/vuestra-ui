import {
  disabled,
  maxLength,
  required,
  schema,
  validate,
} from '@angular/forms/signals';

export interface RoleTexts {
  name: string;
  description: string;
}

/** Rules for name and description of a role; system roles keep their name. */
export function roleSchema(system: () => boolean = () => false) {
  return schema<RoleTexts>(path => {
    required(path.name);
    // spaces only are no name either
    validate(path.name, ({ value }) =>
      value() && !value().trim() ? { kind: 'required' } : undefined
    );
    maxLength(path.name, 255);
    maxLength(path.description, 1024);
    disabled(path.name, system);
  });
}
