import { inject, Service } from '@angular/core';
import {
  CollectionDto,
  ProcessRequestDto,
  ProcessResponseDto,
} from '@vuestra/backend/api';
import { RequestBuilder } from '@vuestra/core/http';
import {
  AddTeamMembersDto,
  OrganizationsApi,
  SaveTeamDto,
  TeamDto,
} from '@vuestra/persons/api';
import { map, Observable } from 'rxjs';

export const TEAMS_KEYS = {
  all: () => ['teams'] as const,
  organization: (organizationId: string) =>
    [...TEAMS_KEYS.all(), organizationId] as const,
  list: (organizationId: string) =>
    [...TEAMS_KEYS.organization(organizationId), 'list'] as const,
  team: (organizationId: string, teamId: string) =>
    [...TEAMS_KEYS.organization(organizationId), teamId] as const,
};

/**
 * Teams of an organization of the current person. Members read them; changes
 * need the role admin or owner (403 otherwise) and an active organization.
 * Teams still used by floor plans or desks cannot be deleted (400
 * `TEAM_IN_USE`, one detail per use).
 */
@Service()
export class TeamsApiService {
  private readonly rb = inject(RequestBuilder);

  /** The teams by name, with their member count but without members. */
  list(organizationId: string): Observable<CollectionDto<TeamDto>> {
    return this.rb.get<CollectionDto<TeamDto>>(OrganizationsApi.QUERY_TEAMS, {
      path: { id: organizationId },
    });
  }

  /** The team with its members. */
  read(organizationId: string, teamId: string): Observable<TeamDto> {
    return this.rb.get<TeamDto>(OrganizationsApi.QUERY_TEAM, {
      path: { id: organizationId, teamId },
    });
  }

  create(
    organizationId: string,
    payload: ProcessRequestDto<SaveTeamDto>
  ): Observable<TeamDto> {
    return this.rb
      .post<
        ProcessResponseDto<TeamDto>,
        ProcessRequestDto<SaveTeamDto>
      >(OrganizationsApi.COMMAND_TEAMS, { value: payload }, { path: { id: organizationId } })
      .pipe(map(response => response.data));
  }

  update(
    organizationId: string,
    teamId: string,
    payload: ProcessRequestDto<SaveTeamDto>
  ): Observable<TeamDto> {
    return this.rb
      .put<
        ProcessResponseDto<TeamDto>,
        ProcessRequestDto<SaveTeamDto>
      >(OrganizationsApi.COMMAND_TEAM, { value: payload }, { path: { id: organizationId, teamId } })
      .pipe(map(response => response.data));
  }

  delete(organizationId: string, teamId: string): Observable<void> {
    return this.rb.delete<void>(OrganizationsApi.COMMAND_TEAM, {
      path: { id: organizationId, teamId },
    });
  }

  /** Adds employees; returns the team with its members. */
  addMembers(
    organizationId: string,
    teamId: string,
    payload: ProcessRequestDto<AddTeamMembersDto>
  ): Observable<TeamDto> {
    return this.rb
      .post<
        ProcessResponseDto<TeamDto>,
        ProcessRequestDto<AddTeamMembersDto>
      >(OrganizationsApi.COMMAND_TEAM_MEMBERS, { value: payload }, { path: { id: organizationId, teamId } })
      .pipe(map(response => response.data));
  }

  removeMember(
    organizationId: string,
    teamId: string,
    employmentId: string
  ): Observable<void> {
    return this.rb.delete<void>(OrganizationsApi.COMMAND_TEAM_MEMBER, {
      path: { id: organizationId, teamId, employmentId },
    });
  }
}
