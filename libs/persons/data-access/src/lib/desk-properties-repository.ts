import { Service } from '@angular/core';
import { FloorPlansApi } from '@vuestra/persons/api';
import { PropertyDefinitionsRepository } from '@vuestra/properties/data-access';

/**
 * The desk properties of an organization (path `{ id: organizationId }`).
 * Members read them; changes need the role admin or owner and an active
 * organization. Desks support the types of `DESK_PROPERTY_TYPES`.
 */
@Service()
export class DeskPropertiesRepository extends PropertyDefinitionsRepository {
  protected readonly scope = 'desk';
  protected readonly endpoints = {
    query: FloorPlansApi.QUERY_DESK_PROPERTIES,
    command: FloorPlansApi.COMMAND_DESK_PROPERTIES,
  };

  /** The path of the desk properties of an organization. */
  static path(organizationId: string): { id: string } {
    return { id: organizationId };
  }
}
