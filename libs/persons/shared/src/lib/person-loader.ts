import { DataLoader } from '@vuestra/components/collection-select';
import { PersonSummaryDto } from '@vuestra/persons/api';
import { PersonsClient } from '@vuestra/persons/data-access';

/**
 * Loads persons for a `vx-collection-select`, ordered by last and first name.
 * What the user types is searched in the names.
 */
export function personLoader(
  client: PersonsClient
): DataLoader<PersonSummaryDto> {
  return ({ $top, $skip, filter }) =>
    client.read({ $top, $skip, search: filter?.[0]?.value });
}
