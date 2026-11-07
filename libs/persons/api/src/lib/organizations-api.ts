export class OrganizationsApi {
  static readonly QUERY_ORGANIZATIONS = '{api}/business/query/organizations';
  static readonly QUERY_ORGANIZATION =
    '{api}/business/query/organizations/{id}';
  static readonly QUERY_EMPLOYEES =
    '{api}/business/query/organizations/{id}/employees';
  static readonly QUERY_TEAMS = '{api}/business/query/organizations/{id}/teams';
  static readonly QUERY_TEAM =
    '{api}/business/query/organizations/{id}/teams/{teamId}';

  static readonly COMMAND_ORGANIZATIONS =
    '{api}/business/command/organizations';
  static readonly COMMAND_ORGANIZATION =
    '{api}/business/command/organizations/{id}';
  static readonly COMMAND_ARCHIVE_ORGANIZATION =
    '{api}/business/command/organizations/{id}/archive';
  static readonly COMMAND_RESTORE_ORGANIZATION =
    '{api}/business/command/organizations/{id}/restore';
  static readonly COMMAND_EMPLOYEES =
    '{api}/business/command/organizations/{id}/employees';
  static readonly COMMAND_EMPLOYEE =
    '{api}/business/command/organizations/{id}/employees/{employmentId}';
  static readonly COMMAND_TEAMS =
    '{api}/business/command/organizations/{id}/teams';
  static readonly COMMAND_TEAM =
    '{api}/business/command/organizations/{id}/teams/{teamId}';
  static readonly COMMAND_TEAM_MEMBERS =
    '{api}/business/command/organizations/{id}/teams/{teamId}/members';
  static readonly COMMAND_TEAM_MEMBER =
    '{api}/business/command/organizations/{id}/teams/{teamId}/members/{employmentId}';
}
