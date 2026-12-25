import { inject, Service } from '@angular/core';
import {
  AccessApi,
  PermissionDefinitionDto,
  PrincipalDto,
  ProfilePermissionsDto,
  RoleDto,
  RoleMemberDto,
  SaveRoleDto,
} from '@vuestra/access/api';
import { CollectionDto } from '@vuestra/backend/api';
import { RequestBuilder } from '@vuestra/core/http';
import { Observable } from 'rxjs';

export const ACCESS_KEYS = {
  all: () => ['access'] as const,
  /** The permissions of any user, to invalidate them. */
  allMyPermissions: () => [...ACCESS_KEYS.all(), 'my-permissions'] as const,
  myPermissions: (userId: string | undefined) =>
    [...ACCESS_KEYS.allMyPermissions(), userId] as const,
  permissions: () => [...ACCESS_KEYS.all(), 'permissions'] as const,
  roles: () => [...ACCESS_KEYS.all(), 'roles'] as const,
  roleList: () => [...ACCESS_KEYS.roles(), 'list'] as const,
  role: (id: string) => [...ACCESS_KEYS.roles(), id] as const,
  roleMembers: (id: string) => [...ACCESS_KEYS.role(id), 'members'] as const,
  principals: (search: string) =>
    [...ACCESS_KEYS.all(), 'principals', search] as const,
};

@Service()
export class AccessApiService {
  private readonly rb = inject(RequestBuilder);

  /** The permissions the current user holds through their roles. */
  myPermissions(): Observable<ProfilePermissionsDto> {
    return this.rb.get<ProfilePermissionsDto>(AccessApi.QUERY_MY_PERMISSIONS);
  }

  /**
   * Persons and organizations to share entities with: the user's active
   * organizations and colleagues matching the search, any other person only
   * by exact email.
   */
  principals(search = ''): Observable<CollectionDto<PrincipalDto>> {
    return this.rb.get<CollectionDto<PrincipalDto>>(
      AccessApi.QUERY_PRINCIPALS,
      { query: { search } }
    );
  }

  /** The permissions roles can grant. */
  permissions(): Observable<CollectionDto<PermissionDefinitionDto>> {
    return this.rb.get<CollectionDto<PermissionDefinitionDto>>(
      AccessApi.QUERY_PERMISSIONS
    );
  }

  /** All roles, system roles first. */
  roles(): Observable<CollectionDto<RoleDto>> {
    return this.rb.get<CollectionDto<RoleDto>>(AccessApi.QUERY_ROLES);
  }

  role(id: string): Observable<RoleDto> {
    return this.rb.get<RoleDto>(AccessApi.QUERY_ROLE, { path: { id } });
  }

  roleMembers(id: string): Observable<CollectionDto<RoleMemberDto>> {
    return this.rb.get<CollectionDto<RoleMemberDto>>(
      AccessApi.QUERY_ROLE_MEMBERS,
      { path: { id } }
    );
  }

  createRole(value: SaveRoleDto): Observable<RoleDto> {
    return this.rb.post<RoleDto, SaveRoleDto>(AccessApi.COMMAND_ROLES, {
      value,
    });
  }

  updateRole(id: string, value: SaveRoleDto): Observable<RoleDto> {
    return this.rb.put<RoleDto, SaveRoleDto>(
      AccessApi.COMMAND_ROLE,
      { value },
      { path: { id } }
    );
  }

  /** Deletes a role with its assignments. */
  deleteRole(id: string): Observable<void> {
    return this.rb.delete<void>(AccessApi.COMMAND_ROLE, { path: { id } });
  }

  assignRole(id: string, personId: string): Observable<RoleMemberDto> {
    return this.rb.post<RoleMemberDto, { personId: string }>(
      AccessApi.COMMAND_ROLE_MEMBERS,
      { value: { personId } },
      { path: { id } }
    );
  }

  unassignRole(id: string, personId: string): Observable<void> {
    return this.rb.delete<void>(AccessApi.COMMAND_ROLE_MEMBER, {
      path: { id, personId },
    });
  }
}
