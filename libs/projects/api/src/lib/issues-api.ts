export class IssuesApi {
  static readonly QUERY_ISSUES = '{api}/business/query/projects/issues';
  static readonly QUERY_ISSUE = '{api}/business/query/projects/issues/{id}';
  static readonly QUERY_ISSUE_CHILDREN =
    '{api}/business/query/projects/issues/{id}/children';

  static readonly COMMAND_ISSUES = '{api}/business/command/projects/issues';
  static readonly COMMAND_ISSUES_BULK_UPDATE =
    '{api}/business/command/projects/issues/bulk-update';
  static readonly COMMAND_ISSUES_BULK_DELETE =
    '{api}/business/command/projects/issues/bulk-delete';
}
