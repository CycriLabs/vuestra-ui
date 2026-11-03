import { resource, Signal } from '@angular/core';
import {
  disabled,
  email,
  maxLength,
  min,
  max,
  minLength,
  pattern,
  readonly,
  required,
  schema,
  validate,
  validateAsync,
  ValidationError,
} from '@angular/forms/signals';
import type { DataLoader } from '@eam-js/components/collection-select';
import { DateRange, startOfDay } from '@eam-js/components/date-picker';
import { delay, of } from 'rxjs';

export interface Team {
  id: number;
  name: string;
}

export interface FormBlockModel {
  name: string;
  username: string;
  email: string;
  age: number | null;
  password: string;
  confirmPassword: string;
  bio: string;
  country: string | null;
  languages: string[] | null;
  timezone: string | null;
  team: Team | null;
  startDate: Date | null;
  vacation: DateRange | null;
  followUp: Date | null;
  plan: string | null;
  contact: 'email' | 'phone' | null;
  phone: string;
  skills: string[];
  attachments: File[];
  newsletter: boolean;
  terms: boolean;
}

export function initialFormBlockModel(): FormBlockModel {
  return {
    name: '',
    username: '',
    email: '',
    age: null,
    password: '',
    confirmPassword: '',
    bio: '',
    country: null,
    languages: [],
    timezone: null,
    team: null,
    startDate: null,
    vacation: null,
    followUp: null,
    plan: null,
    contact: null,
    phone: '',
    skills: [],
    attachments: [],
    newsletter: false,
    terms: false,
  };
}

export const COUNTRIES = [
  'Austria',
  'France',
  'Germany',
  'Italy',
  'Netherlands',
  'Spain',
  'Switzerland',
];

export const LANGUAGES = [
  { code: 'de', label: 'German' },
  { code: 'en', label: 'English' },
  { code: 'es', label: 'Spanish' },
  { code: 'fr', label: 'French' },
  { code: 'it', label: 'Italian' },
];

export const TIMEZONES = Intl.supportedValuesOf('timeZone');

export const PLANS = ['Free', 'Pro', 'Enterprise'];

const TEAMS: Team[] = [
  'Accounting',
  'Customer Success',
  'Design',
  'Engineering',
  'Facilities',
  'Finance',
  'Human Resources',
  'Legal',
  'Marketing',
  'Operations',
  'Platform',
  'Product',
  'Quality Assurance',
  'Research',
  'Sales',
  'Security',
  'Support',
].map((name, index) => ({ id: index + 1, name }));

/**
 * Loads the teams page by page, filtered by name, like a backend collection
 * endpoint would.
 */
export const loadTeams: DataLoader<Team> = request => {
  const search = (
    (request as { filter?: { value: string }[] }).filter?.[0]?.value ?? ''
  ).toLowerCase();
  const matches = TEAMS.filter(team =>
    team.name.toLowerCase().includes(search)
  );
  const skip = request.$skip ?? 0;
  const data = matches.slice(skip, skip + (request.$top ?? 10));
  return of({
    data,
    meta: {
      count: data.length,
      filterCount: matches.length,
      totalCount: TEAMS.length,
    },
  }).pipe(delay(300));
};

const TAKEN_USERNAMES = ['admin', 'root', 'vuestra'];

/** Pretends to ask a backend whether the username is still free. */
async function isUsernameTaken(username: string, abortSignal: AbortSignal) {
  await new Promise<void>((resolve, reject) => {
    const timeout = setTimeout(resolve, 600);
    abortSignal.addEventListener('abort', () => {
      clearTimeout(timeout);
      reject(abortSignal.reason);
    });
  });
  return TAKEN_USERNAMES.includes(username.toLowerCase());
}

const MAX_FILE_SIZE = 1024 * 1024;

export function formBlockSchema(state: {
  disabled: Signal<boolean>;
  readonly: Signal<boolean>;
}) {
  return schema<FormBlockModel>(path => {
    disabled(path, () => state.disabled());
    readonly(path, () => state.readonly());

    // account
    required(path.name);
    minLength(path.name, 2);
    maxLength(path.name, 50);

    required(path.username);
    pattern(path.username, /^[a-z0-9_]+$/, {
      message: 'Use lowercase letters, digits and underscores only.',
    });
    validateAsync(path.username, {
      params: ({ value }) => value(),
      factory: params =>
        resource({
          params,
          loader: ({ params, abortSignal }) =>
            isUsernameTaken(params, abortSignal),
        }),
      onSuccess: taken =>
        taken
          ? { kind: 'taken', message: 'This username is already taken.' }
          : null,
      onError: () => null,
    });

    required(path.email);
    email(path.email);

    required(path.age);
    min(path.age, 18);
    max(path.age, 120);

    required(path.password);
    minLength(path.password, 8);
    pattern(path.password, /\d/, {
      message: 'The password must contain at least one digit.',
    });

    // cross-field: must repeat the password
    required(path.confirmPassword);
    validate(path.confirmPassword, ({ value, valueOf }) =>
      value() && value() !== valueOf(path.password)
        ? { kind: 'mismatch', message: 'The passwords do not match.' }
        : null
    );

    maxLength(path.bio, 200);

    // preferences
    required(path.country);
    // `required` covers null (and marks the field required), but treats an
    // empty array as a value, so check the length, too
    required(path.languages);
    validate(path.languages, ({ value }) => {
      const count = value()?.length ?? 0;
      if (value() && count === 0) {
        return { kind: 'required' };
      }
      return count > 3
        ? { kind: 'maxLength', message: 'Please pick at most 3 languages.' }
        : null;
    });
    required(path.timezone);
    required(path.team);
    required(path.plan);
    required(path.contact, { message: 'Please choose how to contact you.' });
    // cross-field: only needed when contact by phone is wanted
    required(path.phone, {
      when: ({ valueOf }) => valueOf(path.contact) === 'phone',
    });
    pattern(path.phone, /^\+?[\d ]{6,}$/, {
      message: 'Please enter a phone number, e.g. +49 30 123456.',
    });

    // schedule
    required(path.startDate);
    validate(path.startDate, ({ value }) => {
      const date = value();
      const today = startOfDay(new Date());
      // carries `minDate` for the generic `formErrors.minDate` message
      const error: ValidationError & { minDate: Date } = {
        kind: 'minDate',
        minDate: today,
      };
      return date && date < today ? error : null;
    });
    required(path.vacation);
    validate(path.vacation, ({ value }) => {
      const range = value();
      return range && (!range.start || !range.end)
        ? { kind: 'incomplete', message: 'Please pick a start and an end.' }
        : null;
    });
    validate(path.followUp, ({ value, valueOf }) => {
      const followUp = value();
      const start = valueOf(path.startDate);
      return followUp && start && followUp < start
        ? {
            kind: 'beforeStart',
            message: 'The follow-up must not be before the start date.',
          }
        : null;
    });

    // extras
    minLength(path.skills, 1, { message: 'Please add at least one skill.' });
    maxLength(path.skills, 5, { message: 'Please add at most 5 skills.' });
    maxLength(path.attachments, 3, {
      message: 'Please attach at most 3 files.',
    });
    validate(path.attachments, ({ value }) =>
      value().some(file => file.size > MAX_FILE_SIZE)
        ? { kind: 'fileSize', message: 'Each file must be 1 MB or smaller.' }
        : null
    );
    required(path.terms, { message: 'Please accept the terms.' });
  });
}
