import { Service } from '@angular/core';
import { DeskType, FloorPlansApi } from '@vuestra/persons/api';
import {
  PropertyDefinitionsPath,
  PropertyDefinitionsRepository,
} from '@vuestra/properties/data-access';

/**
 * The properties of the desks of a type of an organization (path
 * `{ id: organizationId, type }`); each desk type has its own properties.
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

  /** The path of the properties of a desk type of an organization. */
  static path(
    organizationId: string,
    type: DeskType = 'DESK'
  ): { id: string; type: DeskType } {
    return { id: organizationId, type };
  }

  /** The desk type is a query parameter; desks are the default. */
  protected override queryOf(path: PropertyDefinitionsPath) {
    return path['type'] && path['type'] !== 'DESK'
      ? { type: path['type'] }
      : undefined;
  }
}
