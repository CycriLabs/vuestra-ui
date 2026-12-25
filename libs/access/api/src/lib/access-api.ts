export class AccessApi {
  static readonly QUERY_MY_PERMISSIONS =
    '{api}/business/query/profile/me/permissions';
  static readonly QUERY_PERMISSIONS = '{api}/business/query/access/permissions';
  static readonly QUERY_ROLES = '{api}/business/query/access/roles';
  static readonly QUERY_ROLE = '{api}/business/query/access/roles/{id}';
  static readonly QUERY_ROLE_MEMBERS =
    '{api}/business/query/access/roles/{id}/members';
  static readonly COMMAND_ROLES = '{api}/business/command/access/roles';
  static readonly COMMAND_ROLE = '{api}/business/command/access/roles/{id}';
  static readonly COMMAND_ROLE_MEMBERS =
    '{api}/business/command/access/roles/{id}/members';
  static readonly COMMAND_ROLE_MEMBER =
    '{api}/business/command/access/roles/{id}/members/{personId}';
  static readonly QUERY_PRINCIPALS = '{api}/business/query/access/principals';
}
