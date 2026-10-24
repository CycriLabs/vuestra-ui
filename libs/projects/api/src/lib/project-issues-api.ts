export class ProjectIssuesApi {
  static readonly QUERY_ISSUES =
    '{api}/business/query/projects/{projectSlug}/issues';
  static readonly QUERY_ISSUE =
    '{api}/business/query/projects/{projectSlug}/issues/{id}';
  static readonly QUERY_ISSUE_RELATIONSHIPS =
    '{api}/business/query/projects/{projectSlug}/issues/{id}/relationships';
  static readonly QUERY_ISSUE_REVISIONS =
    '{api}/business/query/projects/{projectSlug}/issues/{id}/revisions';
  static readonly QUERY_ISSUE_COMMENTS =
    '{api}/business/query/projects/{projectSlug}/issues/{id}/comments';

  static readonly COMMAND_ISSUES =
    '{api}/business/command/projects/{projectSlug}/issues';
  static readonly COMMAND_ISSUE =
    '{api}/business/command/projects/{projectSlug}/issues/{id}';
  static readonly COMMAND_ISSUE_RELATIONSHIPS =
    '{api}/business/command/projects/{projectSlug}/issues/{id}/relationships';
  static readonly COMMAND_ISSUE_CREATE_RELATIONSHIP =
    '{api}/business/command/projects/{projectSlug}/issues/{id}/relationships/create';
  static readonly COMMAND_ISSUE_REMOVE_RELATIONSHIP =
    '{api}/business/command/projects/{projectSlug}/issues/{id}/relationships/remove';
  static readonly COMMAND_ISSUE_RANK =
    '{api}/business/command/projects/{projectSlug}/issues/{id}/rank';
  static readonly COMMAND_ISSUE_COMMENTS =
    '{api}/business/command/projects/{projectSlug}/issues/{id}/comments';
}
