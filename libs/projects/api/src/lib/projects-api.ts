export class ProjectsApi {
  static readonly QUERY_PROJECTS = '{api}/business/query/projects';
  static readonly QUERY_PROJECT = '{api}/business/query/projects/{slug}';
  static readonly QUERY_ASSIGNEES =
    '{api}/business/query/projects/{slug}/assignees';

  static readonly CMD_CREATE = '{api}/business/command/projects';
  static readonly CMD_UPDATE = '{api}/business/command/projects/{slug}';
  static readonly CMD_DELETE = '{api}/business/command/projects/{slug}';
}
