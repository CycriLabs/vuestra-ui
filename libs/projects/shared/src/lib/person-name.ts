/** Full name of a person, e.g. "Alice Smith". */
export function personName(person: {
  firstName: string;
  lastName?: string | null;
}): string {
  return [person.firstName, person.lastName].filter(Boolean).join(' ');
}
