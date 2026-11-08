import { inject } from '@angular/core';
import {
  createPayload,
  ProcessRequestDto,
  ProcessResponseDto,
} from '@vuestra/backend/api';
import { queryOptions, RequestBuilder } from '@vuestra/core/http';
import {
  PropertyDefinition,
  SavePropertyDefinition,
} from '@vuestra/properties/api';
import { lastValueFrom, map, Observable } from 'rxjs';

/**
 * Where the definitions of an owner live. Both are URL templates of the
 * request builder; a single definition appends `/{key}` to the command URL.
 */
export interface PropertyDefinitionsEndpoints {
  /** List, e.g. `{api}/business/query/organizations/{id}/properties/desk`. */
  query: string;
  /**
   * Create (POST), reorder (PUT), and update and delete a definition at
   * `/{key}`, e.g. `{api}/business/command/organizations/{id}/properties/desk`.
   */
  command: string;
}

/** The path parameters of the endpoints, e.g. `{ id: organizationId }`. */
export type PropertyDefinitionsPath = Record<string, string>;

export const PROPERTY_DEFINITIONS_KEYS = {
  all: () => ['property-definitions'] as const,
  scope: (scope: string) =>
    [...PROPERTY_DEFINITIONS_KEYS.all(), scope] as const,
  owner: (scope: string, path: PropertyDefinitionsPath) =>
    [...PROPERTY_DEFINITIONS_KEYS.scope(scope), path] as const,
};

/**
 * The property definitions of one kind of entity of an owner, e.g. the desk
 * properties of an organization. Modules extend it with their endpoints:
 *
 * ```ts
 * @Service()
 * export class DeskPropertiesRepository extends PropertyDefinitionsRepository {
 *   protected readonly scope = 'desk';
 *   protected readonly endpoints = {
 *     query: '{api}/business/query/organizations/{id}/properties/desk',
 *     command: '{api}/business/command/organizations/{id}/properties/desk',
 *   };
 * }
 * ```
 */
export abstract class PropertyDefinitionsRepository {
  private readonly rb = inject(RequestBuilder);

  /** Distinguishes the query keys of the kinds of entities, e.g. `desk`. */
  protected abstract readonly scope: string;
  protected abstract readonly endpoints: PropertyDefinitionsEndpoints;

  /**
   * Query parameters of all requests, e.g. a kind of entity that is no path
   * segment; none by default.
   */
  protected queryOf(
    _path: PropertyDefinitionsPath
  ): Record<string, string> | undefined {
    return undefined;
  }

  /** The query key of the definitions of an owner. */
  queryKey(path: PropertyDefinitionsPath) {
    return PROPERTY_DEFINITIONS_KEYS.owner(this.scope, path);
  }

  /** Query options of the definitions of an owner, in their order. */
  definitions(path: PropertyDefinitionsPath) {
    return queryOptions({
      queryKey: this.queryKey(path),
      queryFn: () => lastValueFrom(this.list(path)),
    });
  }

  list(path: PropertyDefinitionsPath): Observable<PropertyDefinition[]> {
    return this.rb.get<PropertyDefinition[]>(this.endpoints.query, {
      path,
      query: this.queryOf(path),
    });
  }

  /** Creates a definition; its key is created from the name. */
  create(
    path: PropertyDefinitionsPath,
    definition: SavePropertyDefinition
  ): Observable<PropertyDefinition> {
    return this.rb
      .post<
        ProcessResponseDto<PropertyDefinition>,
        ProcessRequestDto<SavePropertyDefinition>
      >(this.endpoints.command, { value: createPayload(definition) }, { path, query: this.queryOf(path) })
      .pipe(map(response => response.data));
  }

  /** Updates a definition; its type cannot change. */
  update(
    path: PropertyDefinitionsPath,
    key: string,
    definition: SavePropertyDefinition
  ): Observable<PropertyDefinition> {
    return this.rb
      .put<
        ProcessResponseDto<PropertyDefinition>,
        ProcessRequestDto<SavePropertyDefinition>
      >(this.definitionUrl(), { value: createPayload(definition) }, { path: { ...path, key }, query: this.queryOf(path) })
      .pipe(map(response => response.data));
  }

  delete(path: PropertyDefinitionsPath, key: string): Observable<void> {
    return this.rb.delete<void>(this.definitionUrl(), {
      path: { ...path, key },
      query: this.queryOf(path),
    });
  }

  /** Orders the definitions by the given keys, which are all keys. */
  reorder(
    path: PropertyDefinitionsPath,
    keys: string[]
  ): Observable<PropertyDefinition[]> {
    return this.rb
      .put<
        ProcessResponseDto<PropertyDefinition[]>,
        ProcessRequestDto<{ keys: string[] }>
      >(this.endpoints.command, { value: createPayload({ keys }) }, { path, query: this.queryOf(path) })
      .pipe(map(response => response.data));
  }

  private definitionUrl(): string {
    return `${this.endpoints.command}/{key}`;
  }
}
